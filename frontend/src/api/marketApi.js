/**
 * marketApi.js
 * Central place for every HTTP call the frontend makes.
 * All functions talk to the Express backend (port 4000).
 * Express then proxies to FastAPI — the frontend never calls FastAPI directly.
 */
import axios from "axios";

const BASE = import.meta.env.VITE_API_URL || "";

/**
 * Upload a .feather file.
 * onProgress receives a number 0-100 so the UI can show a progress bar.
 */
export async function uploadFile(file, onProgress) {
  const form = new FormData();
  form.append("file", file);

  const { data } = await axios.post(`${BASE}/upload`, form, {
    onUploadProgress: (e) => {
      const pct = Math.round((e.loaded * 100) / e.total);
      onProgress(pct);
    },
  });
  return data; // { rows: number }
}

/** Fetch contract summary — counts, unique expiries, unique strikes. */
export async function fetchMetadata() {
  const { data } = await axios.get(`${BASE}/metadata`);
  return data;
}

/** Fetch filtered rows. body = { instrument, expiry, strike, symbol } */
export async function fetchFiltered(filters) {
  const { data } = await axios.post(`${BASE}/filter`, filters);
  return data; // array of row objects
}
