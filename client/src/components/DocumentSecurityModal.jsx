import React, { useState, useEffect, useCallback } from 'react';
import Modal from './Modal';
import Button from './Button';
import Badge from './Badge';
import Loader from './Loader';
import api from '../services/api';
import { useNotification } from '../context/NotificationContext';

const DocumentSecurityModal = ({ isOpen, onClose, document }) => {
  const [activeShares, setActiveShares] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const { notifySuccess, notifyError } = useNotification();

  const fetchData = useCallback(async () => {
    if (!document) return;
    setLoading(true);
    try {
      const [sharesRes, logsRes] = await Promise.all([
        api.get(`/secure-documents/${document._id}/shares`),
        api.get(`/secure-documents/${document._id}/audit`)
      ]);
      setActiveShares(sharesRes.shares || []);
      setAuditLogs(logsRes.logs || []);
    } catch (error) {
      console.error(error);
      notifyError('Failed to load security details');
    } finally {
      setLoading(false);
    }
  }, [document, notifyError]);

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen, fetchData]);

  const handleShare = async () => {
    if (!document?.caseId?.assignedLawyer) {
       notifyError('No lawyer assigned to this matter.');
       return;
    }
    setSharing(true);
    try {
      await api.post(`/secure-documents/${document._id}/share`, {
        lawyerId: document.caseId.assignedLawyer
      });
      notifySuccess('Document securely shared with lawyer.');
      fetchData();
    } catch (error) {
       notifyError(error.response?.data?.message || 'Failed to share document.');
    } finally {
      setSharing(false);
    }
  };

  const handleRevoke = async (lawyerId) => {
    try {
      await api.delete(`/secure-documents/${document._id}/share/${lawyerId}`);
      notifySuccess('Access revoked.');
      fetchData();
    } catch (error) {
       notifyError(error.response?.data?.message || 'Failed to revoke access.');
    }
  };

  const getActionBadge = (action) => {
    switch(action) {
      case 'UPLOAD': return <Badge variant="primary">Uploaded</Badge>;
      case 'SHARE': return <Badge variant="success">Shared</Badge>;
      case 'ACCESS': return <Badge variant="info">Accessed</Badge>;
      case 'DOWNLOAD': return <Badge variant="secondary">Downloaded</Badge>;
      case 'REVOKE': return <Badge variant="warning">Revoked</Badge>;
      case 'VERIFY': return <Badge variant="success">Verified</Badge>;
      case 'INTEGRITY_FAILED': return <Badge variant="danger">Integrity Error</Badge>;
      default: return <Badge>{action}</Badge>;
    }
  };

  if (!document) return null;

  const hasAssignedLawyer = !!document.caseId?.assignedLawyer;
  const isShared = activeShares.some(s => s.status === 'Active');
  const activeShare = activeShares.find(s => s.status === 'Active');

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Document Security & Access" size="lg">
      {loading ? (
        <Loader />
      ) : (
        <div className="d-flex flex-column gap-4">
          
          {/* Status Section */}
          <div className="card shadow-sm border-0 bg-light p-3">
            <h6 className="mb-3">Security Status</h6>
            <div className="row">
               <div className="col-6">
                 <div className="text-muted text-uppercase fw-bold" style={{ fontSize: '0.75rem', letterSpacing: '0.5px', marginBottom: '4px' }}>Integrity Check</div>
                 {document.fileHash ? (
                   <div className="d-flex align-items-center text-success fw-medium" style={{ gap: '8px' }}>
                     <i className="bi bi-shield-check"></i> SHA-256 Protected
                   </div>
                 ) : (
                   <div className="fw-medium text-dark">Standard</div>
                 )}
               </div>
               <div className="col-6">
                 <div className="text-muted text-uppercase fw-bold" style={{ fontSize: '0.75rem', letterSpacing: '0.5px', marginBottom: '4px' }}>Encryption</div>
                 {document.encryptionIV ? (
                   <div className="d-flex align-items-center text-success fw-medium" style={{ gap: '8px' }}>
                     <i className="bi bi-lock-fill"></i> AES-256-GCM
                   </div>
                 ) : (
                   <div className="fw-medium text-dark">Unencrypted</div>
                 )}
               </div>
            </div>
            {document.fileHash && (
               <div className="mt-2 text-muted small" style={{wordBreak: 'break-all'}}>
                 Hash: <code>{document.fileHash}</code>
               </div>
            )}
          </div>

          {/* Access Control Section */}
          <div>
            <h6 className="mb-3">Lawyer Access</h6>
            {!document.caseId ? (
              <p className="text-muted small mb-0">This document is not linked to a legal matter. Assign it to a matter to share it with a lawyer.</p>
            ) : !hasAssignedLawyer ? (
              <p className="text-muted small mb-0">No lawyer is currently assigned to the matter: <strong>{document.caseId.title}</strong>.</p>
            ) : (
              <div className="d-flex align-items-center justify-content-between p-3 border rounded">
                <div>
                  <strong>{document.caseId.title}</strong>
                  <div className="text-muted small mt-1 d-flex align-items-center">
                    {isShared ? (
                      <>
                        Currently shared with the assigned lawyer.
                        {activeShare?.lastViewedAt && (
                          <span className="ms-2 d-inline-flex align-items-center" style={{ color: '#0ea5e9' }} title={`Viewed on ${new Date(activeShare.lastViewedAt).toLocaleString()}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" className="me-1">
                              <path d="M8.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L2.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093L8.95 4.992a.252.252 0 0 1 .02-.022zm-.92 5.14.92.92a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 1 0-1.091-1.028L9.477 9.417l-.485-.486-.943 1.179z"/>
                            </svg>
                            Viewed
                          </span>
                        )}
                      </>
                    ) : 'Not currently shared.'}
                  </div>
                </div>
                {isShared ? (
                   <Button variant="outline-danger" size="sm" onClick={() => handleRevoke(activeShare.lawyerId._id || activeShare.lawyerId)}>
                     Revoke Access
                   </Button>
                ) : (
                   <Button size="sm" onClick={handleShare} disabled={sharing}>
                     {sharing ? 'Sharing...' : 'Share Securely'}
                   </Button>
                )}
              </div>
            )}
          </div>

          {/* Audit Log Section */}
          <div>
             <h6 className="mb-3">Audit Trail</h6>
             {auditLogs.length === 0 ? (
               <p className="text-muted small">No audit logs found.</p>
             ) : (
               <div className="table-responsive" style={{ maxHeight: '250px', overflowY: 'auto' }}>
                 <table className="table table-sm table-hover text-start">
                   <thead className="table-light sticky-top">
                     <tr>
                       <th>Time</th>
                       <th>Action</th>
                       <th>User Role</th>
                       <th>Details</th>
                     </tr>
                   </thead>
                   <tbody>
                     {auditLogs.map(log => (
                       <tr key={log._id}>
                         <td className="small text-muted">{new Date(log.createdAt).toLocaleString()}</td>
                         <td>{getActionBadge(log.action)}</td>
                         <td className="small">{log.role}</td>
                         <td className="small text-truncate" style={{maxWidth: '200px'}} title={log.details}>{log.details}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             )}
          </div>

        </div>
      )}
    </Modal>
  );
};

export default DocumentSecurityModal;
