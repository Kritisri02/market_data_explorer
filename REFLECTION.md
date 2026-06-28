# Reflection — Market Data Explorer

## 1. What did I know before?

- Basic HTML / CSS and JavaScript syntax.
- How to write simple Python scripts.
- That React is a JavaScript library for building UIs, but had not built a multi-component app.
- That APIs exist and are called over HTTP, but had never built one.

---

## 2. What did I learn?

### React
- How to split a UI into small, single-responsibility components (FileUpload, SummaryPanel, FilterPanel, DataGrid).
- Why custom hooks (`useMarketData`) exist: to keep components focused on rendering and extract all state/logic into a reusable function.
- How controlled components work — every dropdown value lives in React state, so the UI is always in sync with the data.

### Node.js / Express
- How middleware works: Multer intercepts the request before the route handler runs and attaches the file to `req.file`.
- Why an API gateway pattern is useful: one place to handle CORS, auth, and error formatting for all downstream services.

### FastAPI / Python
- How to hold server-side state between requests using a module-level variable.
- How Pandas boolean masks chain together to implement multi-field filtering without writing SQL.
- Why PyArrow is needed: Pandas uses it under the hood to read `.feather` files.

### General
- How three independent processes (React, Express, FastAPI) communicate over HTTP and why each runs on a different port.
- Why you cap result sets (5 000 rows) before sending them to the browser.

---

## 3. Challenges Faced

| Challenge | Resolution |
|-----------|-----------|
| Multer v2 dropped the default export, so `multer({...})` threw `TypeError: multer is not a function` | Checked the v2 docs, updated the import to `const { diskStorage } = require("multer")` while keeping `multer` as the callable factory |
| Feather files from different data vendors use different column names (`EXPIRY_DT` vs `expiry_date` vs `expiry`) | Wrote helper functions that try a priority list of known column names and raise a clear error if none match |
| AG Grid threw an error when `rowData` was `undefined` on first render | Added an early return (`if (!rows || rows.length === 0) return null`) so the grid only mounts when data is ready |
| Datetime columns in Pandas are not JSON-serialisable | Converted all datetime columns to strings before calling `.to_dict(orient="records")` |
| Vite's `npm create vite@latest .` cancelled when the folder already existed | Scaffolded into a temp sub-folder then moved the files over |

---

## 4. Dataset Assumptions

- The file is in Apache Feather v2 format (IPC format), readable by `pd.read_feather`.
- It contains at least one column for instrument type whose value is one of `CE`, `PE`, or `FUT`.
- It contains at least one column for expiry date (string or datetime).
- Strike price and symbol columns are present for options but may be absent or NaN for FUT rows.
- String columns may have leading/trailing whitespace, which is stripped on upload.

---

## 5. Future Improvements

- **Authentication** — Add JWT login so only authorised users can upload and query data.
- **Persistent storage** — Store uploaded files in Amazon S3 instead of on local disk so the service can scale horizontally.
- **Charts** — Add a Recharts or Plotly panel showing open interest or volume by strike.
- **WebSocket streaming** — For very large files, stream rows to the frontend incrementally rather than waiting for the full filter response.
- **Dark mode** — MUI's `createTheme` makes this a one-line change once the toggle UI is added.
- **Column chooser** — Let users show/hide AG Grid columns so they can focus on the fields they care about.
- **Unit tests** — Add Vitest for React components and Pytest for the FastAPI endpoints.
