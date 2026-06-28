import { useState } from "react";
import {
  Box, Container, Typography, Divider, Snackbar, Alert,
  AppBar, Toolbar,
} from "@mui/material";
import BarChartIcon from "@mui/icons-material/BarChart";
import FileUpload   from "./components/FileUpload";
import SummaryPanel from "./components/SummaryPanel";
import FilterPanel  from "./components/FilterPanel";
import DataGrid     from "./components/DataGrid";
import { useMarketData } from "./hooks/useMarketData";

export default function App() {
  const {
    uploadProgress, rowCount, metadata,
    filteredRows, loading, error, upload, applyFilters,
  } = useMarketData();

  const [snackOpen, setSnackOpen] = useState(false);
  const prevError = error;

  // surface errors via snackbar
  if (error && !snackOpen) setSnackOpen(true);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      {/* ── Header ── */}
      <AppBar position="static" elevation={0} sx={{ bgcolor: "primary.main", borderBottom: "1px solid #283593" }}>
        <Toolbar>
          <BarChartIcon sx={{ mr: 1.5, fontSize: 28 }} />
          <Typography variant="h6" sx={{ color: "#fff", fontWeight: 700, letterSpacing: "-0.3px" }}>
            Market Data Explorer
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* ── Upload + Summary row ── */}
        <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", alignItems: "flex-start" }}>
          <Box sx={{ flex: "0 0 auto" }}>
            <FileUpload
              onUpload={upload}
              uploadProgress={uploadProgress}
              rowCount={rowCount}
              error={null}   /* errors shown via snackbar */
            />
          </Box>
          {metadata && (
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <SummaryPanel metadata={metadata} />
            </Box>
          )}
        </Box>

        {/* ── Filters ── */}
        {metadata && (
          <>
            <Divider sx={{ my: 3 }} />
            <FilterPanel metadata={metadata} onApply={applyFilters} />
          </>
        )}

        {/* ── Grid ── */}
        <DataGrid rows={filteredRows} loading={loading} />
      </Container>

      {/* ── Error snackbar ── */}
      <Snackbar
        open={snackOpen}
        autoHideDuration={5000}
        onClose={() => setSnackOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="error" onClose={() => setSnackOpen(false)} sx={{ width: "100%" }}>
          {prevError}
        </Alert>
      </Snackbar>
    </Box>
  );
}
