"""
main.py  — FastAPI service
Owns the Feather file parsing and all data operations.
The DataFrame is stored in a module-level variable so it stays in memory
between requests (avoids re-reading the file on every call).
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os
import pandas as pd
import numpy as np
import io
import orjson

app = FastAPI(title="Market Data Service")

# Allow requests from Express (localhost:4000) and React dev server (localhost:5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4000", "http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_PATH = "latest.feather"

# In-memory store — replaced on every upload, reloaded on restart
def _load_from_disk() -> Optional[pd.DataFrame]:
    if os.path.exists(UPLOAD_PATH):
        try:
            return pd.read_feather(UPLOAD_PATH)
        except Exception:
            pass
    return None

_df: Optional[pd.DataFrame] = _load_from_disk()


# ── Helpers ─────────────────────────────────────────────────────────────────

def _require_data():
    """Raise a 400 if no file has been uploaded yet."""
    if _df is None:
        raise HTTPException(status_code=400, detail="No data loaded. Please upload a file first.")


def _instrument_col(df: pd.DataFrame) -> str:
    """
    Detect which column holds the instrument type (CE / PE / FUT).
    Common column names in NSE feather files are tried in order.
    """
    for name in ("Instrument", "instrument_type", "INSTRUMENT", "instrument", "InstrumentType"):
        if name in df.columns:
            return name
    raise HTTPException(status_code=422, detail="Cannot find instrument column in file.")


def _expiry_col(df: pd.DataFrame) -> str:
    for name in ("Expiry", "expiry_date", "EXPIRY_DT", "expiry", "ExpiryDate"):
        if name in df.columns:
            return name
    raise HTTPException(status_code=422, detail="Cannot find expiry column in file.")


def _strike_col(df: pd.DataFrame) -> str:
    for name in ("Strike", "strike_price", "STRIKE_PR", "strike", "StrikePrice"):
        if name in df.columns:
            return name
    return None  # FUT rows have no strike — not fatal


def _symbol_col(df: pd.DataFrame) -> str:
    for name in ("Symbol", "symbol", "SYMBOL", "underlying"):
        if name in df.columns:
            return name
    return None


# ── Endpoints ────────────────────────────────────────────────────────────────

@app.get("/columns")
async def columns():
    """Debug — return actual column names in the loaded DataFrame."""
    if _df is None:
        return {"columns": []}
    return {"columns": list(_df.columns), "dtypes": {c: str(t) for c, t in _df.dtypes.items()}}


@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    """Accept a .feather file, parse it, store DataFrame in memory."""
    global _df
    contents = await file.read()
    try:
        _df = pd.read_feather(io.BytesIO(contents))
        # Persist to disk so restarts don't wipe state
        with open(UPLOAD_PATH, "wb") as f:
            f.write(contents)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Cannot parse feather file: {e}")

    # Normalise all string columns — strip whitespace that trips up filters
    for col in _df.select_dtypes(include="object").columns:
        _df[col] = _df[col].str.strip()

    return {"rows": len(_df)}


@app.get("/metadata")
async def metadata():
    """
    Return contract counts and unique filter values.
    Expiries are grouped by instrument so the frontend can show
    only the relevant expiries when an instrument is selected.
    """
    _require_data()

    inst_col = _instrument_col(_df)
    exp_col = _expiry_col(_df)
    strike_col = _strike_col(_df)
    symbol_col = _symbol_col(_df)

    instruments = sorted(_df[inst_col].dropna().unique().tolist())

    # Build per-instrument expiry lists (sorted as strings; convert to str for JSON)
    expiries_by_inst = {}
    for inst in instruments:
        mask = _df[inst_col] == inst
        exp_vals = (
            _df.loc[mask, exp_col].dropna().astype(str).unique().tolist()
        )
        expiries_by_inst[inst] = sorted(exp_vals)

    strikes = []
    if strike_col:
        strikes = sorted(
            _df[strike_col].dropna().astype(float).unique().tolist()
        )

    symbols = []
    if symbol_col:
        symbols = sorted(_df[symbol_col].dropna().unique().tolist())

    # Count rows per instrument type
    counts = _df[inst_col].value_counts().to_dict()

    return {
        "instruments": instruments,
        "expiries": expiries_by_inst,        # { "CE": [...], "PE": [...], "FUT": [...] }
        "strikes": strikes,
        "symbols": symbols,
        "total_ce": int(counts.get("CE", 0)),
        "total_pe": int(counts.get("PE", 0)),
        "total_fut": int(counts.get("FUT", 0)),
        "unique_expiries": int(
            _df[exp_col].dropna().nunique()
        ),
        "unique_strikes": int(
            _df[strike_col].dropna().nunique() if strike_col else 0
        ),
    }


class FilterRequest(BaseModel):
    instrument: Optional[str] = None
    expiry: Optional[str] = None
    strike: Optional[float] = None
    symbol: Optional[str] = None


@app.post("/filter")
async def filter_data(req: FilterRequest):
    _require_data()

    inst_col   = _instrument_col(_df)
    exp_col    = _expiry_col(_df)
    strike_col = _strike_col(_df)
    symbol_col = _symbol_col(_df)

    mask = pd.Series([True] * len(_df), index=_df.index)

    if req.instrument:
        mask &= _df[inst_col] == req.instrument
    if req.expiry:
        mask &= _df[exp_col].astype(str) == req.expiry
    if req.strike is not None and strike_col:
        mask &= _df[strike_col] == req.strike
    if req.symbol and symbol_col:
        mask &= _df[symbol_col] == req.symbol

    result = _df[mask].head(5000).copy()

    # Convert any non-JSON-serialisable columns to strings
    for col in result.columns:
        if result[col].dtype.kind in ("M",):          # datetime
            result[col] = result[col].astype(str)
        elif hasattr(result[col].dtype, "tz"):        # tz-aware
            result[col] = result[col].astype(str)

    records = result.to_dict(orient="records")
    return Response(content=orjson.dumps(records), media_type="application/json")
