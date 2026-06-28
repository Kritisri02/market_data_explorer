import { useState, useRef } from "react";
import {
  Box, Button, Typography, LinearProgress, Alert, Paper, Chip,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";

export default function FileUpload({ onUpload, uploadProgress, rowCount }) {
  const [localError, setLocalError] = useState(null);
  const [fileName,   setFileName]   = useState(null);
  const [dragging,   setDragging]   = useState(false);
  const inputRef = useRef();

  const handle = (file) => {
    if (!file) return;
    if (!file.name.endsWith(".feather")) {
      setLocalError("Only .feather files are accepted.");
      return;
    }
    setLocalError(null);
    setFileName(file.name);
    onUpload(file);
  };

  const uploading = uploadProgress > 0 && uploadProgress < 100;

  return (
    <Paper
      sx={{
        p: 3, minWidth: 300,
        border: dragging ? "2px dashed #1a237e" : "1px solid #e0e3ef",
        transition: "border 0.2s",
        bgcolor: dragging ? "#e8eaf6" : "background.paper",
      }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); handle(e.dataTransfer.files[0]); }}
    >
      <Typography variant="h6" gutterBottom>Upload File</Typography>

      <Button
        variant="contained"
        component="label"
        startIcon={<CloudUploadIcon />}
        disabled={uploading}
      >
        Choose .feather
        <input ref={inputRef} type="file" accept=".feather" hidden onChange={(e) => handle(e.target.files[0])} />
      </Button>

      {fileName && !uploading && (
        <Chip
          icon={<InsertDriveFileIcon />}
          label={fileName}
          size="small"
          sx={{ ml: 1.5, maxWidth: 200, mt: 0.5 }}
        />
      )}

      {uploading && (
        <Box sx={{ mt: 2 }}>
          <LinearProgress variant="determinate" value={uploadProgress} sx={{ borderRadius: 4, height: 6 }} />
          <Typography variant="caption" color="text.secondary">{uploadProgress}%</Typography>
        </Box>
      )}

      {rowCount !== null && !uploading && (
        <Alert severity="success" sx={{ mt: 2, py: 0.5 }}>
          {rowCount.toLocaleString()} records loaded
        </Alert>
      )}

      {localError && (
        <Alert severity="error" sx={{ mt: 2, py: 0.5 }}>{localError}</Alert>
      )}
    </Paper>
  );
}
