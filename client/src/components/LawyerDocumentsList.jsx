import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from './Loader';
import EmptyState from './EmptyState';
import Button from './Button';
import Modal from './Modal';
import { useNotification } from '../context/NotificationContext';

const LawyerDocumentsList = ({ matter }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestData, setRequestData] = useState({ documentType: '', reason: '', dueDate: '' });
  const [requesting, setRequesting] = useState(false);
  const { notifyError, notifySuccess } = useNotification();
  
  const matterId = matter?._id;

  useEffect(() => {
    const fetchSharedDocs = async () => {
      try {
        const res = await api.get(`/secure-documents/matter/${matterId}`);
        setDocuments(res.documents || []);
      } catch (error) {
        notifyError('Failed to load shared documents');
      } finally {
        setLoading(false);
      }
    };
    if (matterId) fetchSharedDocs();
  }, [matterId, notifyError]);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setRequesting(true);
    try {
      await api.post('/document-requests', {
        caseId: matterId,
        recipientId: matter?.citizenOwner?._id || matter?.citizenOwner,
        documentType: requestData.documentType,
        reason: requestData.reason,
        priority: 'MEDIUM',
        dueDate: requestData.dueDate
      });
      notifySuccess('Document requested successfully.');
      setShowRequestModal(false);
      setRequestData({ documentType: '', reason: '', dueDate: '' });
    } catch (err) {
      notifyError('Failed to request document.');
    } finally {
      setRequesting(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const res = await api.get(`/secure-documents/${doc._id}/secure-download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res]));
      const link = document.createElement('a');
      link.href = url;
      let finalName = doc.documentName;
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

  const handleView = async (doc) => {
    try {
      const res = await api.get(`/secure-documents/${doc._id}/secure-download?action=view`, { responseType: 'blob' });
      
      // Determine file extension, ignoring .enc if present
      let filename = doc.documentName;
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
      
      // Revoke URL after viewing
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      notifyError('Failed to securely view the document.');
    }
  };

  if (loading) return <div className="py-4 text-center"><Loader size="sm" /></div>;

  return (
    <div>
      <div className="d-flex justify-content-end mb-3">
        <Button variant="primary" onClick={() => setShowRequestModal(true)}>
          + Request Document
        </Button>
      </div>

      {documents.length === 0 ? (
        <EmptyState 
          title="No Documents Shared" 
          description="The citizen has not shared any documents with you for this matter securely yet." 
        />
      ) : (
        <div className="row g-3">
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
                <div className="d-flex gap-2 ms-3 flex-shrink-0">
                  <Button size="sm" variant="outline-secondary" onClick={() => handleView(doc)}>
                    View
                  </Button>
                  <Button size="sm" variant="outline-primary" onClick={() => handleDownload(doc)}>
                    Download
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Request Document Modal */}
      <Modal isOpen={showRequestModal} onClose={() => setShowRequestModal(false)} title="Request Document">
        <form onSubmit={handleRequestSubmit}>
          <div className="mb-3">
            <label className="form-label fw-bold">Document Type / Name</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Aadhar Card, Invoice #123" 
              value={requestData.documentType} 
              onChange={e => setRequestData({...requestData, documentType: e.target.value})} 
              required 
            />
          </div>
          <div className="mb-3">
            <label className="form-label fw-bold">Reason for Request</label>
            <textarea 
              className="form-control" 
              rows="3" 
              placeholder="Explain why you need this document..." 
              value={requestData.reason} 
              onChange={e => setRequestData({...requestData, reason: e.target.value})} 
              required 
            />
          </div>
          <div className="mb-4">
            <label className="form-label fw-bold">Due Date (Optional)</label>
            <input 
              type="date" 
              className="form-control" 
              value={requestData.dueDate} 
              onChange={e => setRequestData({...requestData, dueDate: e.target.value})} 
            />
          </div>
          <div className="d-flex justify-content-end gap-2">
            <Button type="button" variant="outline-secondary" onClick={() => setShowRequestModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={requesting || !requestData.documentType || !requestData.reason}>
              {requesting ? 'Sending Request...' : 'Send Request'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LawyerDocumentsList;
