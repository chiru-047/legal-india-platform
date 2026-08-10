import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import AIInsightsPanel from '../components/AIInsightsPanel';
import CourtOrderUpload from '../components/CourtOrderUpload';
import CourtOrderViewer from '../components/CourtOrderViewer';
import LegalGuidancePanel from '../components/LegalGuidancePanel';
import { useNotification } from '../context/NotificationContext';

const LegalMatterDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotification();
  
  const [matterData, setMatterData] = useState(null);
  const [courtOrders, setCourtOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchMatter = useCallback(async () => {
    try {
      const res = await api.get(`/cases/${id}`); // Using the same backend API for backwards compatibility
      setMatterData(res.data);
      
      // Fetch Court Orders
      const orderRes = await api.get(`/legal-matters/${id}/court-orders`);
      setCourtOrders(orderRes.data || []);
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMatter();
  }, [fetchMatter]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/cases/${id}`);
      notifySuccess('Legal Matter deleted successfully');
      navigate('/citizen/legal-matters');
    } catch (err) {
      notifyError('Failed to delete legal matter');
      setDeleting(false);
      setIsDeleteOpen(false);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    try {
      await api.delete(`/court-orders/${orderId}`);
      notifySuccess('Court Order deleted');
      setCourtOrders(prev => prev.filter(o => o._id !== orderId));
    } catch (err) {
      notifyError('Failed to delete court order');
    }
  };

  const handleDownloadSummary = async (orderId) => {
    try {
      window.open((import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000') + `/api/court-orders/${orderId}/download-summary`, '_blank');
    } catch (err) {
      notifyError('Failed to initiate download');
    }
  };

  if (loading) return <Loader fullScreen />;
  if (error || !matterData) return <EmptyState title="Legal Matter not found" description="The matter you are looking for does not exist or you do not have permission." />;

  return (
    <div>
      <div className="mb-4">
        <Link to="/citizen/legal-matters" className="text-decoration-none">&larr; Back to Legal Matters</Link>
      </div>

      <div className="d-flex justify-content-between align-items-start mb-4">
        <PageHeader 
          title={matterData.title} 
          subtitle={`Created on ${new Date(matterData.createdAt).toLocaleDateString()}`}
        />
        <div className="d-flex gap-2">
          <Button variant="danger" onClick={() => setIsDeleteOpen(true)}>Delete</Button>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <Card title="Matter Overview" className="mb-4">
            <div className="mb-4">
              <strong>Description:</strong>
              <p className="mt-1" style={{ whiteSpace: 'pre-wrap' }}>{matterData.description}</p>
            </div>
            
            <div className="row">
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Status</strong>
                <Badge variant="primary">{matterData.status}</Badge>
              </div>
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Priority</strong>
                <Badge variant={matterData.priority === 'High' ? 'danger' : 'info'}>{matterData.priority}</Badge>
              </div>
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Matter Type</strong>
                <span>{matterData.caseType}</span>
              </div>
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Court Name</strong>
                <span>{matterData.courtName || 'Not specified'}</span>
              </div>
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Filing Date</strong>
                <span>{matterData.filingDate ? new Date(matterData.filingDate).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="col-6 mb-3">
                <strong className="d-block text-muted small">Hearing Date</strong>
                <span>{matterData.hearingDate ? new Date(matterData.hearingDate).toLocaleDateString() : 'N/A'}</span>
              </div>
            </div>
          </Card>

          <Card title="Notes">
            <p className="text-muted">{matterData.notes || 'No notes added to this matter.'}</p>
          </Card>

          {/* Smart Legal Guidance */}
          <LegalGuidancePanel matterId={matterData._id} />

          {/* AI Insights Panel */}
          <AIInsightsPanel matter={matterData} onUpdate={fetchMatter} />

          {/* Court Orders Section */}
          <div className="mt-5">
            <h3 className="mb-3 border-bottom pb-2">Court Orders</h3>
            <CourtOrderUpload 
              legalMatterId={matterData._id} 
              onUploadComplete={() => fetchMatter()} 
            />
            
            {courtOrders.length > 0 ? (
              <div className="d-flex flex-column gap-4 mt-4">
                {courtOrders.map(order => (
                  <CourtOrderViewer 
                    key={order._id} 
                    order={order} 
                    onDelete={handleDeleteOrder}
                    onDownload={handleDownloadSummary}
                  />
                ))}
              </div>
            ) : (
              <p className="text-muted text-center py-4 bg-light rounded">
                No court orders analyzed yet. Upload one above.
              </p>
            )}
          </div>

        </div>

        <div className="col-12 col-lg-4">
          <Card title="Assigned Lawyer" className="mb-4">
            {matterData.assignedLawyer ? (
              <div>
                <strong className="d-block text-primary">{matterData.assignedLawyer.fullName}</strong>
                <a href={`mailto:${matterData.assignedLawyer.email}`} className="d-block small">{matterData.assignedLawyer.email}</a>
                <span className="d-block small mt-1">{matterData.assignedLawyer.phone}</span>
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
              <p className="text-muted small mb-3">Manage documents associated with this matter.</p>
              <Link to={`/citizen/documents?caseId=${matterData._id}`}>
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
        title="Delete Legal Matter"
        message="Are you sure you want to delete this matter? This action cannot be undone and will delete all associated documents."
        confirmText={deleting ? 'Deleting...' : 'Delete Matter'}
      />
    </div>
  );
};

export default LegalMatterDetail;
