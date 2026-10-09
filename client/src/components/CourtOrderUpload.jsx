import React, { useState } from 'react';
import api from '../services/api';
import Button from './Button';
import Loader from './Loader';
import { useNotification } from '../context/NotificationContext';

const CourtOrderUpload = ({ legalMatterId, onUploadComplete }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const { notifySuccess, notifyError } = useNotification();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf' && !selectedFile.type.startsWith('image/')) {
        notifyError("Only PDF and image files are supported.");
        return;
      }
      if (selectedFile.size > 50 * 1024 * 1024) {
        notifyError("File exceeds 50MB limit.");
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      notifyError("Please select a PDF or image file.");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('documentFile', file);
    formData.append('legalMatterId', legalMatterId);

    try {
      // The AI analysis happens on upload, so this might take a few seconds
      const res = await api.post('/court-orders/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      notifySuccess("Court order analyzed successfully!");
      setFile(null);
      if (onUploadComplete) onUploadComplete(res.data);
    } catch (err) {
      notifyError(err.response?.data?.message || "Failed to upload and analyze court order.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card shadow-sm border-0 mb-4 p-4 text-center bg-light">
      <h5 className="mb-3">Upload Court Order for AI Analysis</h5>
      <p className="text-muted small mb-4">
        Upload a court order (max 50MB). The AI will extract the text, analyze the legal terminology, summarize directions, and generate next steps.
      </p>
      
      {uploading ? (
        <div className="py-4">
          <Loader />
          <p className="mt-3 text-primary fw-medium">AI is analyzing the court order...</p>
        </div>
      ) : (
        <form onSubmit={handleUpload}>
          <div className="mb-3">
            <input 
              type="file" 
              className="form-control" 
              accept="application/pdf,image/*"
              onChange={handleFileChange}
            />
          </div>
          <Button type="submit" disabled={!file} fullWidth>
            Upload & Analyze Order
          </Button>
        </form>
      )}
    </div>
  );
};

export default CourtOrderUpload;
