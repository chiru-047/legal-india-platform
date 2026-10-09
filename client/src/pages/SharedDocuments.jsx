import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import { useNotification } from '../context/NotificationContext';

const SharedDocuments = () => {
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notifyError, notifySuccess } = useNotification();

  useEffect(() => {
    const fetchSharedDocs = async () => {
      try {
        const res = await api.get('/secure-documents/shared-with-me');
        // The API returns an array of DocumentShare objects
        setShares(res.documents || []);
      } catch (error) {
        notifyError('Failed to load shared documents');
      } finally {
        setLoading(false);
      }
    };
    fetchSharedDocs();
  }, [notifyError]);

  const handleDownload = async (docId, docName) => {
    try {
      const res = await api.get(`/secure-documents/${docId}/secure-download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res]));
      const link = document.createElement('a');
      link.href = url;
      let finalName = docName;
      if (!finalName.toLowerCase().endsWith('.zip')) finalName += '.zip';
      link.setAttribute('download', finalName);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      notifySuccess('Secure download initiated.');
    } catch (err) {
      notifyError('Failed to securely download the document.');
    }
  };

  const handleView = async (docId, docName) => {
    try {
      const res = await api.get(`/secure-documents/${docId}/secure-download?action=view`, { responseType: 'blob' });
      
      let filename = docName;
      if (filename.endsWith('.enc')) {
        filename = filename.slice(0, -4);
      }
      const fileExt = filename.split('.').pop().toLowerCase();
      
      let mimeType = 'application/pdf';
      if (['jpg', 'jpeg'].includes(fileExt)) mimeType = 'image/jpeg';
      else if (fileExt === 'png') mimeType = 'image/png';
      
      const fileBlob = new Blob([res], { type: mimeType });
      const url = window.URL.createObjectURL(fileBlob);
      window.open(url, '_blank');
      
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      notifyError('Failed to securely view the document.');
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div>
      <PageHeader 
        title="Shared Documents" 
        subtitle="A centralized vault of all documents securely shared with you by your clients." 
      />

      {shares.length === 0 ? (
        <EmptyState 
          title="No Documents Shared Yet" 
          description="Documents shared with you by citizens will securely appear here." 
        />
      ) : (
        <div className="row g-4">
          {shares.map(share => {
            const doc = share.documentId;
            const citizen = share.citizenId;
            const matter = share.legalMatterId;

            return (
              <div key={share._id} className="col-12 col-xl-6">
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body">
                    <div className="d-flex align-items-center mb-3">
                       <div className="bg-primary bg-opacity-10 text-primary rounded p-3 me-3" style={{ fontSize: '1.5rem' }}>
                         📄
                       </div>
                       <div className="text-truncate flex-grow-1">
                         <h5 className="card-title text-truncate mb-1" title={doc.documentName}>{doc.documentName}</h5>
                         <span className="badge bg-light text-dark border">{doc.category}</span>
                       </div>
                    </div>

                    <div className="small mb-3">
                      <div className="d-flex justify-content-between text-muted mb-1">
                        <span><strong>Client:</strong> {citizen.fullName}</span>
                      </div>
                      <div className="d-flex justify-content-between text-muted mb-1">
                        <span className="text-truncate"><strong>Matter:</strong> {matter ? matter.title : 'Unassigned'}</span>
                      </div>
                      <div className="d-flex justify-content-between text-muted">
                        <span><strong>Shared On:</strong> {new Date(share.sharedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {doc.fileHash && (
                       <div className="text-success small mb-3">
                         <i className="bi bi-shield-lock-fill me-1"></i> AES-256 Encrypted
                       </div>
                    )}

                    <div className="d-flex gap-2 mt-auto pt-3 border-top">
                      <Button variant="outline-secondary" className="flex-grow-1" onClick={() => handleView(doc._id, doc.documentName)}>
                        View
                      </Button>
                      <Button variant="primary" className="flex-grow-1" onClick={() => handleDownload(doc._id, doc.documentName)}>
                        Download
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SharedDocuments;
