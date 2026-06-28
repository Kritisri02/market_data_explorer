/**
 * useMarketData.js
 * Custom hook — keeps all server-state in one place.
 * Components call this hook and get back data + action functions.
 */
import { useState, useCallback } from "react";
import { uploadFile, fetchMetadata, fetchFiltered } from "../api/marketApi";

export function useMarketData() {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [rowCount, setRowCount] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [filteredRows, setFilteredRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const upload = useCallback(async (file) => {
    setError(null);
    setUploadProgress(0);
    try {
      const result = await uploadFile(file, setUploadProgress);
      setRowCount(result.rows);
      // After upload, refresh metadata immediately
      const meta = await fetchMetadata();
      setMetadata(meta);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  }, []);

  const applyFilters = useCallback(async (filters) => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchFiltered(filters);
      setFilteredRows(rows);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    uploadProgress,
    rowCount,
    metadata,
    filteredRows,
    loading,
    error,
    upload,
    applyFilters,
  };
}
