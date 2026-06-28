# Market Data Explorer

A full-stack web application for uploading and exploring `.feather` market data files containing Futures (FUT), Call Options (CE), and Put Options (PE) contracts.

## Architecture

```
React (port 5173)
      ↓  HTTP
Express API Gateway (port 4000)
      ↓  HTTP
FastAPI Python Service (port 8000)
      ↓  Pandas / PyArrow
Feather File (in-memory DataFrame)
```

## Folder Structure

```
project/
├── frontend/          # React + Vite + MUI + AG Grid
│   └── src/
│       ├── api/           marketApi.js   — all HTTP calls
│       ├── hooks/         useMarketData.js — shared state
│       └── components/    FileUpload, SummaryPanel, FilterPanel, DataGrid
├── backend/           # Express API gateway
│   ├── middleware/    upload.js  — Multer config
│   ├── routes/        market.js  — /upload /metadata /filter
│   └── server.js
├── python-service/    # FastAPI + Pandas
│   ├── main.py
│   └── requirements.txt
└── README.md
```

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18+ |
| Python | 3.10+ |
| npm | 9+ |
| pip | 23+ |

## Installation & Setup

### 1 — Python Service

```bash
cd python-service
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

### 2 — Express Backend

```bash
cd backend
npm install
```

### 3 — React Frontend

```bash
cd frontend
npm install
```

## Running the Project

Open **three separate terminals**.

### Terminal 1 — FastAPI

```bash
cd python-service
venv\Scripts\activate        # Windows
uvicorn main:app --reload --port 8000
```

### Terminal 2 — Express

```bash
cd backend
npm run dev
```

### Terminal 3 — React

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload` | Upload `.feather` file → `{ rows: number }` |
| GET  | `/metadata` | Contract counts, expiries, strikes, symbols |
| POST | `/filter` | Filter rows → array of row objects |

### Filter request body

```json
{
  "instrument": "CE",
  "expiry": "2024-01-25",
  "strike": 19500,
  "symbol": "NIFTY"
}
```

All fields are optional. Omit or pass `null` to skip that filter.

## Key Design Decisions

- **Express as gateway** — React never talks directly to FastAPI. This means you can add auth, rate-limiting, or logging in one place.
- **In-memory DataFrame** — FastAPI holds the parsed DataFrame in a module-level variable. Filters run in microseconds without re-reading the file.
- **Per-instrument expiry grouping** — The metadata endpoint returns expiries grouped by instrument type so the frontend can show only relevant dates.
- **5 000 row cap on /filter** — Prevents the browser from freezing on large datasets.
