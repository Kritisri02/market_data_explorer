import { useState, useEffect } from "react";
import {
  Box, Grid, FormControl, InputLabel, Select, MenuItem,
  Button, Typography, Chip, Stack,
} from "@mui/material";
import FilterAltIcon   from "@mui/icons-material/FilterAlt";
import ClearAllIcon    from "@mui/icons-material/ClearAll";

const EMPTY = { instrument: "", expiry: "", strike: "", symbol: "" };

export default function FilterPanel({ metadata, onApply }) {
  const [filters, setFilters] = useState(EMPTY);

  // Reset expiry when instrument changes
  useEffect(() => {
    setFilters((f) => ({ ...f, expiry: "" }));
  }, [filters.instrument]);

  if (!metadata) return null;

  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));

  const expiries =
    filters.instrument && metadata.expiries[filters.instrument]
      ? metadata.expiries[filters.instrument]
      : Object.values(metadata.expiries).flat();

  const handleApply = () => {
    const clean = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== "")
    );
    onApply(clean);
  };

  const handleClear = () => {
    setFilters(EMPTY);
    onApply({});
  };

  // Active chips — only non-empty values
  const activeFilters = Object.entries(filters).filter(([, v]) => v !== "");

  return (
    <Box>
      <Typography variant="h6" gutterBottom>Filters</Typography>

      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} sm={6} md={3}>
          <FormControl fullWidth size="small">
            <InputLabel>Instrument</InputLabel>
            <Select value={filters.instrument} label="Instrument" onChange={set("instrument")}>
              <MenuItem value="">All</MenuItem>
              {metadata.instruments.map((i) => <MenuItem key={i} value={i}>{i}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <FormControl fullWidth size="small">
            <InputLabel>Expiry</InputLabel>
            <Select value={filters.expiry} label="Expiry" onChange={set("expiry")}>
              <MenuItem value="">All</MenuItem>
              {expiries.map((ex) => <MenuItem key={ex} value={ex}>{ex}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Strike</InputLabel>
            <Select value={filters.strike} label="Strike" onChange={set("strike")}>
              <MenuItem value="">All</MenuItem>
              {metadata.strikes.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={6} md={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Symbol</InputLabel>
            <Select value={filters.symbol} label="Symbol" onChange={set("symbol")}>
              <MenuItem value="">All</MenuItem>
              {metadata.symbols?.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2} sx={{ display: "flex", gap: 1 }}>
          <Button variant="contained" startIcon={<FilterAltIcon />} onClick={handleApply} fullWidth>
            Apply
          </Button>
          <Button variant="outlined" startIcon={<ClearAllIcon />} onClick={handleClear} fullWidth>
            Clear
          </Button>
        </Grid>
      </Grid>

      {/* Active filter chips */}
      {activeFilters.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: "wrap" }}>
          {activeFilters.map(([key, val]) => (
            <Chip
              key={key}
              label={`${key}: ${val}`}
              size="small"
              onDelete={() => {
                const next = { ...filters, [key]: "" };
                setFilters(next);
                const clean = Object.fromEntries(
                  Object.entries(next).filter(([, v]) => v !== "")
                );
                onApply(clean);
              }}
              color="primary"
              variant="outlined"
            />
          ))}
        </Stack>
      )}
    </Box>
  );
}
