import { useMemo, useState, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  Box, TextField, Typography, CircularProgress,
  Paper, InputAdornment,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import GridOnIcon from "@mui/icons-material/GridOn";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

export default function DataGrid({ rows, loading }) {
  const gridRef = useRef();
  const [quickFilter, setQuickFilter] = useState("");

  const columnDefs = useMemo(() => {
    if (!rows?.length) return [];
    return Object.keys(rows[0]).map((key) => ({
      field: key, sortable: true, filter: true, resizable: true, minWidth: 120,
    }));
  }, [rows]);

  const defaultColDef = useMemo(() => ({ flex: 1, minWidth: 100 }), []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!rows?.length) {
    return (
      <Box sx={{ textAlign: "center", mt: 8, color: "text.disabled" }}>
        <GridOnIcon sx={{ fontSize: 64, mb: 1, opacity: 0.3 }} />
        <Typography variant="body1">Apply filters to load data</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
        <Typography variant="subtitle2" color="text.secondary">
          <strong style={{ color: "#1a237e" }}>{rows.length.toLocaleString()}</strong> rows
          {rows.length === 5000 && (
            <Typography component="span" variant="caption" color="warning.main" sx={{ ml: 1 }}>
              (capped at 5 000)
            </Typography>
          )}
        </Typography>
        <TextField
          size="small"
          placeholder="Quick search…"
          value={quickFilter}
          onChange={(e) => setQuickFilter(e.target.value)}
          sx={{ width: 220 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <Paper sx={{ overflow: "hidden" }}>
        <div className="ag-theme-alpine" style={{ height: 500, width: "100%" }}>
          <AgGridReact
            ref={gridRef}
            rowData={rows}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            pagination
            paginationPageSize={50}
            quickFilterText={quickFilter}
            animateRows
          />
        </div>
      </Paper>
    </Box>
  );
}
