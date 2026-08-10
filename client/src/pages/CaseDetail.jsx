import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { useNotification } from '../context/NotificationContext';

const CaseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotification();
  
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchCase = async () => {
      try {
        const res = await api.get(`/cases/${id}`);
        setCaseData(res.data);
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchCase();
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/cases/${id}`);
      notifySuccess('Case deleted successfully');
      navigate('/citizen/cases');
    } catch (err) {
      notifyError('Failed to delete case');
      setDeleting(false);
      setIsDeleteOpen(false);
    }
  };

  if (loading) return <Loader fullScreen />;
  if (error || !caseData) return <EmptyState title="Case not found" description="The case you are looking for does not exist or you do not have permission." />;

  return (
    <div>
      <div className="mb-4">
        <Link to="/citizen/cases" className="text-decoration-none">&larr; Back to Cases</Link>
      </div>

      <div className="d-flex justify-content-between align-items-start mb-4">
        <PageHeader 
          title={caseData.title} 
          subtitle={`Created on ${new Date(caseData.createdAt).toLocaleDateString()}`}
        />
        <div className="d-flex gap-2">
          <Button variant="danger" onClick={() => setIsDeleteOpen(true)}>Delete</Button>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <Card title="Case Overview" className="mb-4">
            <div className="mb-4">
              <strong>Description:</strong>
              <p className="mt-1" style={{ whiteSpace: 'pre-wrap' }}>{caseData.description}</p>
            </div>
            
            <div className="row">
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Status</strong>
                <Badge variant="primary">{caseData.status}</Badge>
              </div>
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Priority</strong>
                <Badge variant={caseData.priority === 'High' ? 'danger' : 'info'}>{caseData.priority}</Badge>
              </div>
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Case Type</strong>
                <span>{caseData.caseType}</span>
              </div>
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Court Name</strong>
                <span>{caseData.courtName || 'Not specified'}</span>
              </div>
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Filing Date</strong>
                <span>{caseData.filingDate ? new Date(caseData.filingDate).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Hearing Date</strong>
                <span>{caseData.hearingDate ? new Date(caseData.hearingDate).toLocaleDateString() : 'N/A'}</span>
              </div>
            </div>
          </Card>

          <Card title="Notes">
            <p className="text-muted">{caseData.notes || 'No notes added to this case.'}</p>
          </Card>
        </div>

        <div className="col-12 col-lg-4">
          <Card title="Assigned Lawyer" className="mb-4">
            {caseData.assignedLawyer ? (
              <div>
                <strong className="d-block text-primary">{caseData.assignedLawyer.fullName}</strong>
                <a href={`mailto:${caseData.assignedLawyer.email}`} className="d-block small">{caseData.assignedLawyer.email}</a>
                <span className="d-block small mt-1">{caseData.assignedLawyer.phone}</span>
              </div>
            ) : (
              <div className="text-center py-3">
                <p className="text-muted small mb-3">No lawyer assigned yet.</p>
                <Link to="/lawyers">
                  <Button size="sm" variant="outline" fullWidth>Find a Lawyer</Button>
                </Link>
              </div>
            )}
          </Card>
          
          <Card title="Documents">
            <div className="text-center py-3">
              <p className="text-muted small mb-3">Manage documents associated with this case.</p>
              <Link to={`/citizen/documents?caseId=${caseData._id}`}>
                <Button size="sm" variant="outline" fullWidth>View Documents</Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>

      <ConfirmDialog 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Case"
        message="Are you sure you want to delete this case? This action cannot be undone and will delete all associated documents."
        confirmText={deleting ? 'Deleting...' : 'Delete Case'}
      />
    </div>
  );
};

export default CaseDetail;
