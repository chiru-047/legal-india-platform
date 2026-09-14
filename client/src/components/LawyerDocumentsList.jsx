import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from './Loader';
import EmptyState from './EmptyState';
import Button from './Button';
import { useNotification } from '../context/NotificationContext';

const LawyerDocumentsList = ({ matterId }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notifyError, notifySuccess } = useNotification();

  useEffect(() => {
    const fetchSharedDocs = async () => {
      try {
        const res = await api.get(`/secure-documents/matter/${matterId}`);
        setDocuments(res.data.documents || []);
      } catch (error) {
        notifyError('Failed to load shared documents');
      } finally {
        setLoading(false);
      }
    };
    if (matterId) fetchSharedDocs();
  }, [matterId, notifyError]);

  const handleDownload = async (doc) => {
    try {
      const res = await api.get(`/secure-documents/${doc._id}/secure-download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.documentName);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      notifySuccess('Secure download initiated.');
    } catch (err) {
      notifyError('Failed to securely download the document.');
    }
  };

  if (loading) return <div className="py-4 text-center"><Loader size="sm" /></div>;

  if (documents.length === 0) {
    return (
      <div className="mt-3">
        <EmptyState 
          title="No Documents Shared" 
          description="The citizen has not shared any documents with you for this matter securely yet." 
        />
      </div>
    );
  }

  return (
    <div className="mt-4 row g-3">
      {documents.map(doc => (
        <div key={doc._id} className="col-12 col-md-6">
          <div className="d-flex align-items-center justify-content-between p-3 border rounded shadow-sm bg-light">
            <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
               <span className="text-primary" style={{ fontSize: '1.5rem' }}>📄</span>
               <div className="text-truncate">
                 <strong className="d-block text-truncate" title={doc.documentName}>{doc.documentName}</strong>
                 <small className="text-muted d-block">{doc.category} • {new Date(doc.createdAt).toLocaleDateString()}</small>
                 {doc.fileHash && (
                    <small className="text-success"><i className="bi bi-shield-check"></i> AES-256 Secured</small>
                 )}
               </div>
            </div>
            <Button size="sm" variant="outline-primary" className="ms-3 flex-shrink-0" onClick={() => handleDownload(doc)}>
              Secure Download
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LawyerDocumentsList;
