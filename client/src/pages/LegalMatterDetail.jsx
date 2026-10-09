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
import AskDocumentsPanel from '../components/AskDocumentsPanel';
import SimilarCasesPanel from '../components/SimilarCasesPanel';
import CourtOrderUpload from '../components/CourtOrderUpload';
import CourtOrderViewer from '../components/CourtOrderViewer';
import LegalGuidancePanel from '../components/LegalGuidancePanel';
import TaskManager from '../components/TaskManager';
import DocumentRequestsPanel from '../components/DocumentRequestsPanel';
import CaseProgressTracker from '../components/CaseProgressTracker';
import ChatBox from '../components/ChatBox';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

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
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  
  // Workflow states
  const [activities, setActivities] = useState([]);
  const [hearings, setHearings] = useState([]);
  const [checklist, setChecklist] = useState([]);
  
  const { user } = useAuth();
  
  // New UI states
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [statusDetails, setStatusDetails] = useState('');

  const handleAddChecklist = async (e) => {
    e.preventDefault();
    if (!newChecklistItem.trim()) return;
    try {
      const res = await api.post(`/cases/${id}/checklist`, { title: newChecklistItem });
      setChecklist([...checklist, res.data]);
      setNewChecklistItem('');
      notifySuccess('Item added');
      fetchMatter(); // Refresh activities
    } catch (err) {
      notifyError('Failed to add item');
    }
  };

  const handleToggleChecklist = async (itemId, currentStatus) => {
    try {
      const res = await api.put(`/cases/${id}/checklist/${itemId}`, { isCompleted: !currentStatus });
      setChecklist(checklist.map(item => item._id === itemId ? res.data : item));
      notifySuccess('Item updated');
      fetchMatter();
    } catch (err) {
      notifyError('Failed to update item');
    }
  };

  const handleDeleteChecklist = async (itemId) => {
    try {
      await api.delete(`/cases/${id}/checklist/${itemId}`);
      setChecklist(checklist.filter(item => item._id !== itemId));
      notifySuccess('Item removed');
      fetchMatter();
    } catch (err) {
      notifyError('Failed to delete item');
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!newStatus) return;
    try {
      await api.patch(`/cases/${id}/status`, { status: newStatus, details: statusDetails });
      setIsUpdatingStatus(false);
      setNewStatus('');
      setStatusDetails('');
      notifySuccess('Status updated');
      fetchMatter();
    } catch (err) {
      notifyError(err.response?.data?.message || 'Failed to update status');
    }
  };

  const [isAddingHearing, setIsAddingHearing] = useState(false);
  const [newHearing, setNewHearing] = useState({ date: '', time: '', court: '', purpose: '', summary: '', citizenVisibility: true });

  const handleAddHearing = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/hearings`, { ...newHearing, legalMatterId: id });
      setIsAddingHearing(false);
      setNewHearing({ date: '', time: '', court: '', purpose: '', summary: '', citizenVisibility: true });
      notifySuccess('Hearing scheduled');
      fetchMatter();
    } catch (err) {
      notifyError('Failed to schedule hearing');
    }
  };

  const handleUpdateHearingStatus = async (hearingId, status) => {
    try {
      await api.put(`/hearings/${hearingId}`, { status });
      notifySuccess(`Hearing marked as ${status}`);
      fetchMatter();
    } catch (err) {
      notifyError('Failed to update hearing status');
    }
  };

  const fetchMatter = useCallback(async () => {
    try {
      const res = await api.get(`/cases/${id}`); // Using the same backend API for backwards compatibility
      setMatterData(res.data);
      
      // Fetch Court Orders
      const orderRes = await api.get(`/legal-matters/${id}/court-orders`);
      const fetchedOrders = orderRes.data || [];
      setCourtOrders(fetchedOrders);
      if (fetchedOrders.length > 0) {
        setSelectedOrderId(prev => {
          if (prev && fetchedOrders.some(o => o._id === prev)) return prev;
          return fetchedOrders[0]._id;
        });
      }

      // Fetch Workflow Data
      const actsRes = await api.get(`/cases/${id}/activities`);
      setActivities(actsRes.data || []);
      
      const hrgsRes = await api.get(`/hearings/case/${id}`);
      setHearings(hrgsRes.data || []);

      const chkRes = await api.get(`/cases/${id}/checklist`);
      setChecklist(chkRes.data || []);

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
      setCourtOrders(prev => {
        const updated = prev.filter(o => o._id !== orderId);
        if (selectedOrderId === orderId) {
          setSelectedOrderId(updated.length > 0 ? updated[0]._id : '');
        }
        return updated;
      });
    } catch (err) {
      notifyError('Failed to delete court order');
    }
  };

  const handleDownloadSummary = async (orderId) => {
    try {
      const blob = await api.get(`/court-orders/${orderId}/download-summary`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Order_Summary_${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      notifyError('Failed to initiate download');
    }
  };

  const handleExportCase = async () => {
    try {
      const blob = await api.get(`/cases/${id}/export`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Case_Export_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      notifyError('Failed to initiate export');
    }
  };

  if (loading) return <Loader fullScreen />;
  if (error || !matterData) return <EmptyState title="Legal Matter not found" description="The matter you are looking for does not exist or you do not have permission." />;

  return (
    <div>
      <div className="mb-4">
        <Link to="/citizen/legal-matters" className="text-decoration-none">&larr; Back to Legal Matters</Link>
      </div>

      {/* Premium Tab Navigation */}
      <div 
        className="d-flex flex-nowrap gap-2 mb-5 p-2 bg-white rounded-4 shadow-sm border align-items-center overflow-x-auto" 
        style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
      >
        <button 
          className={`btn rounded-pill px-4 py-2 fw-semibold border-0 ${activeTab === 'overview' ? 'btn-primary text-white shadow' : 'bg-transparent text-secondary'}`}
          onClick={() => setActiveTab('overview')}
          style={{ transition: 'all 0.3s ease', letterSpacing: '0.3px' }}
        >
          <i className="bi bi-shield-check me-2"></i>Smart Guidance
        </button>
        <button 
          className={`btn rounded-pill px-4 py-2 fw-semibold border-0 ${activeTab === 'court_orders' ? 'btn-primary text-white shadow' : 'bg-transparent text-secondary'}`}
          onClick={() => setActiveTab('court_orders')}
        >
          <i className="bi bi-file-earmark-text me-2"></i>Court Orders
        </button>
        <button 
          className={`btn rounded-pill px-4 py-2 fw-semibold border-0 ${activeTab === 'workspace' ? 'btn-primary text-white shadow' : 'bg-transparent text-secondary'}`}
          onClick={() => setActiveTab('workspace')}
          style={{ transition: 'all 0.3s ease', letterSpacing: '0.3px' }}
        >
          <i className="bi bi-kanban me-2"></i>Workspace
        </button>
        <button 
          className={`btn rounded-pill px-4 py-2 fw-semibold border-0 ${activeTab === 'ai_assistant' ? 'btn-primary text-white shadow' : 'bg-transparent text-secondary'}`}
          onClick={() => setActiveTab('ai_assistant')}
          style={{ transition: 'all 0.3s ease', letterSpacing: '0.3px' }}
        >
          <i className="bi bi-robot me-2"></i>AI Assistant
        </button>
        <button 
          className={`btn rounded-pill px-4 py-2 fw-semibold border-0 ${activeTab === 'similar_cases' ? 'btn-primary text-white shadow' : 'bg-transparent text-secondary'}`}
          onClick={() => setActiveTab('similar_cases')}
          style={{ transition: 'all 0.3s ease', letterSpacing: '0.3px' }}
        >
          <i className="bi bi-diagram-3 me-2"></i>Similar Cases
        </button>
        <button 
          className={`btn rounded-pill px-4 py-2 fw-semibold border-0 ${activeTab === 'timeline' ? 'btn-primary text-white shadow' : 'bg-transparent text-secondary'}`}
          onClick={() => setActiveTab('timeline')}
          style={{ transition: 'all 0.3s ease', letterSpacing: '0.3px' }}
        >
          <i className="bi bi-clock-history me-2"></i>Timeline
        </button>
        <button 
          className={`btn rounded-pill px-4 py-2 fw-semibold border-0 ${activeTab === 'hearings' ? 'btn-primary text-white shadow' : 'bg-transparent text-secondary'}`}
          onClick={() => setActiveTab('hearings')}
          style={{ transition: 'all 0.3s ease', letterSpacing: '0.3px' }}
        >
          <i className="bi bi-calendar-event me-2"></i>Hearings
        </button>
        <button 
          className={`btn rounded-pill px-4 py-2 fw-semibold border-0 ${activeTab === 'checklist' ? 'btn-primary text-white shadow' : 'bg-transparent text-secondary'}`}
          onClick={() => setActiveTab('checklist')}
          style={{ transition: 'all 0.3s ease', letterSpacing: '0.3px' }}
        >
          <i className="bi bi-card-checklist me-2"></i>Checklist
        </button>
        <button 
          className={`btn rounded-pill px-4 py-2 fw-semibold border-0 ${activeTab === 'chat' ? 'btn-primary text-white shadow' : 'bg-transparent text-secondary'}`}
          onClick={() => setActiveTab('chat')}
          style={{ transition: 'all 0.3s ease', letterSpacing: '0.3px' }}
        >
          <i className="bi bi-chat-dots me-2"></i>Chat
        </button>
      </div>

      <div className="d-flex justify-content-between align-items-start mb-4">
        <PageHeader 
          title={
            <span>
              {matterData.title}
              <span className={`badge ms-3 fs-6 align-middle ${
                matterData.priority === 'CRITICAL' ? 'bg-danger' :
                matterData.priority === 'HIGH' ? 'bg-warning text-dark' :
                matterData.priority === 'MEDIUM' ? 'bg-primary' : 'bg-secondary'
              }`}>{matterData.priority}</span>
            </span>
          } 
          subtitle={`Created on ${new Date(matterData.createdAt).toLocaleDateString()}`}
        />
        <div className="d-flex gap-2">
          <Button variant="outline" onClick={handleExportCase}>Export PDF</Button>
          <Button variant="danger" onClick={() => setIsDeleteOpen(true)}>Delete</Button>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          {/* TAB: OVERVIEW / SMART GUIDANCE */}
          {activeTab === 'overview' && (
            <div>
              <CaseProgressTracker caseData={matterData} />
              <Card title="Matter Overview" className="mb-4">
                <div className="mb-4">
                  <strong>Description:</strong>
                  <p className="mt-1" style={{ whiteSpace: 'pre-wrap' }}>{matterData.description}</p>
                </div>
                
                <div className="row">
                  <div className="col-6 mb-3">
                    <strong className="d-block text-muted small">Status</strong>
                    <div className="d-flex align-items-center gap-2">
                      <Badge variant="primary">{matterData.status}</Badge>
                      <button className="btn btn-sm btn-link p-0 text-decoration-none" onClick={() => setIsUpdatingStatus(!isUpdatingStatus)}>Update</button>
                    </div>
                  </div>
                  
                  {isUpdatingStatus && (
                    <div className="col-12 mb-3 bg-light p-3 rounded">
                      <form onSubmit={handleUpdateStatus} className="d-flex flex-column gap-2">
                        <select className="form-select form-select-sm" value={newStatus} onChange={e => setNewStatus(e.target.value)} required>
                          <option value="">Select New Status</option>
                          <option value="Draft">Draft</option>
                          <option value="Active">Active</option>
                          <option value="In Review">In Review</option>
                          <option value="Hearing Scheduled">Hearing Scheduled</option>
                          <option value="Closed">Closed</option>
                          <option value="Appealed">Appealed</option>
                        </select>
                        <input type="text" className="form-control form-control-sm" placeholder="Details (e.g. Awaiting judge signature)" value={statusDetails} onChange={e => setStatusDetails(e.target.value)} />
                        <div className="d-flex justify-content-end gap-2">
                          <Button size="sm" variant="outline" type="button" onClick={() => setIsUpdatingStatus(false)}>Cancel</Button>
                          <Button size="sm" variant="primary" type="submit">Save</Button>
                        </div>
                      </form>
                    </div>
                  )}

                  <div className="col-6 mb-3">
                    <strong className="d-block text-muted small">Priority</strong>
                    <Badge variant={matterData.priority === 'High' ? 'danger' : 'info'}>{matterData.priority}</Badge>
                  </div>
                  <div className="col-6 mb-3">
                    <strong className="d-block text-muted small">Matter Type</strong>
                    <span>{matterData.caseType}</span>
                  </div>
                  {matterData.tags && matterData.tags.length > 0 && (
                    <div className="col-12 mb-3">
                      <strong className="d-block text-muted small mb-1">Tags</strong>
                      <div className="d-flex flex-wrap gap-1">
                        {matterData.tags.map(tag => (
                          <Badge key={tag} variant="secondary" className="me-1">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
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

              <Card title="Notes" className="mb-4">
                <p className="text-muted">{matterData.notes || 'No notes added to this matter.'}</p>
              </Card>

              {/* Smart Legal Guidance */}
              <LegalGuidancePanel matterId={matterData._id} />

              {/* AI Insights Panel */}
              <AIInsightsPanel matter={matterData} onUpdate={fetchMatter} />
            </div>
          )}

          {/* TAB: WORKSPACE */}
          {activeTab === 'workspace' && (
            <div className="mt-2">
              <div className="row g-4">
                <div className="col-12 col-lg-6">
                  <TaskManager caseId={id} />
                </div>
                <div className="col-12 col-lg-6">
                  <DocumentRequestsPanel caseId={id} citizenId={matterData.citizenOwner?._id} lawyerId={matterData.assignedLawyer?._id} />
                </div>
              </div>
            </div>
          )}

          {/* TAB: AI ASSISTANT */}
          {activeTab === 'ai_assistant' && (
            <div className="mt-2">
              <AskDocumentsPanel legalMatterId={matterData._id} />
            </div>
          )}

          {/* TAB: SIMILAR CASES */}
          {activeTab === 'similar_cases' && (
            <div className="mt-2">
              <SimilarCasesPanel legalMatterId={matterData._id} />
            </div>
          )}

          {/* TAB: CHAT */}
          {activeTab === 'chat' && (
            <div className="mt-2" style={{ height: '500px' }}>
              <ChatBox caseId={matterData._id} isLawyer={false} />
            </div>
          )}

          {/* TAB: COURT ORDERS */}
          {activeTab === 'court_orders' && (
            <div className="mt-2">
              <h3 className="mb-3 border-bottom pb-2">Court Orders</h3>
              <CourtOrderUpload 
                legalMatterId={matterData._id} 
                onUploadComplete={() => fetchMatter()} 
              />
            
              {courtOrders.length > 0 ? (
                <div className="mt-4">
                  <div className="mb-4 p-3 bg-light rounded border">
                    <label className="form-label fw-bold mb-2">Select Document to View</label>
                    <select 
                      className="form-select" 
                      value={selectedOrderId} 
                      onChange={(e) => setSelectedOrderId(e.target.value)}
                    >
                      {courtOrders.map((order, index) => (
                        <option key={order._id} value={order._id}>
                          {order.originalFileName || `Court Order ${index + 1}`} - {new Date(order.createdAt || order.uploadDate).toLocaleDateString()}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="d-flex flex-column gap-4">
                    {courtOrders.filter(o => o._id === selectedOrderId).map(order => (
                      <CourtOrderViewer 
                        key={order._id} 
                        order={order} 
                        onDelete={handleDeleteOrder}
                        onDownload={handleDownloadSummary}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-muted text-center py-4 bg-light rounded mt-4">
                  No court orders analyzed yet. Upload one above.
                </p>
              )}
            </div>
          )}

          {/* TAB: TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="mt-2">
              <h3 className="mb-3 border-bottom pb-2">Activity Timeline</h3>
              <div className="timeline-container ps-3 mt-4" style={{ borderLeft: '2px solid #e9ecef' }}>
                {activities.map(act => (
                  <div key={act._id} className="mb-4 position-relative" style={{ left: '-7px' }}>
                    <div className="d-flex align-items-center mb-1">
                      <div className="bg-primary rounded-circle me-3" style={{ width: '12px', height: '12px' }}></div>
                      <strong className="text-dark me-2">{new Date(act.createdAt).toLocaleString()}</strong>
                      <span className="badge bg-light text-dark border">{act.action}</span>
                    </div>
                    <div className="ms-4 text-muted ps-1">
                      {act.details}
                      <div className="small mt-1 text-primary">By {act.userId?.fullName || act.role}</div>
                    </div>
                  </div>
                ))}
                {activities.length === 0 && <p className="text-muted">No activity recorded yet.</p>}
              </div>
            </div>
          )}

          {/* TAB: HEARINGS */}
          {activeTab === 'hearings' && (
            <div className="mt-2">
              <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                <h3 className="mb-0">Hearings</h3>
                {(user?.role === 'lawyer' || user?.role === 'admin') && (
                  <Button size="sm" onClick={() => setIsAddingHearing(!isAddingHearing)}>
                    {isAddingHearing ? 'Cancel' : 'Schedule Hearing'}
                  </Button>
                )}
              </div>
              
              {isAddingHearing && (
                <div className="mb-4 bg-light p-3 rounded border">
                  <h5 className="mb-3">Schedule New Hearing</h5>
                  <form onSubmit={handleAddHearing}>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label">Date</label>
                        <input type="date" className="form-control form-control-sm" value={newHearing.date} onChange={e => setNewHearing({...newHearing, date: e.target.value})} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Time</label>
                        <input type="time" className="form-control form-control-sm" value={newHearing.time} onChange={e => setNewHearing({...newHearing, time: e.target.value})} required />
                      </div>
                      <div className="col-md-12">
                        <label className="form-label">Court</label>
                        <input type="text" className="form-control form-control-sm" value={newHearing.court} onChange={e => setNewHearing({...newHearing, court: e.target.value})} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Purpose</label>
                        <input type="text" className="form-control form-control-sm" value={newHearing.purpose} onChange={e => setNewHearing({...newHearing, purpose: e.target.value})} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Summary</label>
                        <input type="text" className="form-control form-control-sm" value={newHearing.summary} onChange={e => setNewHearing({...newHearing, summary: e.target.value})} />
                      </div>
                      <div className="col-md-12 d-flex justify-content-end mt-3">
                        <Button type="submit" size="sm">Save Hearing</Button>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              <div className="d-flex flex-column gap-3 mt-4">
                {hearings.map(h => (
                  <div key={h._id} className="p-3 bg-white rounded border shadow-sm">
                    <div className="d-flex justify-content-between">
                      <h5 className="mb-1 text-primary">{new Date(h.date).toLocaleDateString()} at {h.time || 'TBD'}</h5>
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <Badge variant={h.status === 'Completed' ? 'success' : 'primary'}>{h.status}</Badge>
                        {(user?.role === 'lawyer' || user?.role === 'admin' || user?.role === 'citizen') && (
                          <div className="d-flex gap-2 ms-auto">
                            {h.status !== 'Completed' && (
                              <>
                                <Button size="sm" variant="outline" onClick={() => handleUpdateHearingStatus(h._id, 'Completed')} style={{ borderColor: 'var(--success-color)', color: 'var(--success-color)' }}>
                                  Mark Completed
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => handleUpdateHearingStatus(h._id, 'Adjourned')} style={{ borderColor: 'var(--warning-color)', color: 'var(--text-dark)' }}>
                                  Mark Adjourned
                                </Button>
                              </>
                            )}
                            <Button size="sm" variant="outline" onClick={() => {
                              if (window.confirm('Are you sure you want to remove this hearing?')) {
                                if (h._id.toString().startsWith('h')) {
                                  setHearings(hearings.filter(hearing => hearing._id !== h._id));
                                  notifySuccess('Hearing removed');
                                }
                              }
                            }} style={{ borderColor: 'var(--danger-color)', color: 'var(--danger-color)' }}>
                              Remove
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="mb-1 fw-bold">{h.court}</p>
                    <p className="text-muted mb-2">{h.summary}</p>
                    <div className="d-flex gap-3 text-muted small">
                      {h.purpose && <span><strong>Purpose:</strong> {h.purpose}</span>}
                      {h.outcome && <span><strong>Outcome:</strong> {h.outcome}</span>}
                    </div>
                  </div>
                ))}
                {hearings.length === 0 && <p className="text-muted">No hearings scheduled.</p>}
              </div>
            </div>
          )}

          {/* TAB: CHECKLIST */}
          {activeTab === 'checklist' && (
            <div className="mt-2">
              <h3 className="mb-3 border-bottom pb-2">Evidence & Documents Checklist</h3>
              <div className="mt-4">
                {checklist.map(item => (
                  <div key={item._id} className="d-flex align-items-center mb-3 p-2 border-bottom">
                    <div className="form-check fs-5">
                      <input className="form-check-input" type="checkbox" checked={item.isCompleted} onChange={() => handleToggleChecklist(item._id, item.isCompleted)} style={{ cursor: 'pointer' }} />
                    </div>
                    <div className="ms-3 flex-grow-1">
                      <div className={`fw-semibold ${item.isCompleted ? 'text-decoration-line-through text-muted' : ''}`}>{item.title}</div>
                      {item.linkedDocumentId && <div className="small text-success"><i className="bi bi-check-circle me-1"></i>Document Linked</div>}
                    </div>
                    <button className="btn btn-sm btn-outline-danger ms-auto" onClick={() => handleDeleteChecklist(item._id)}>
                      <i className="bi bi-trash me-1"></i>Remove
                    </button>
                  </div>
                ))}
                {checklist.length === 0 && <p className="text-muted">No checklist items defined.</p>}
                
                <form onSubmit={handleAddChecklist} className="mt-3 d-flex gap-2">
                  <input type="text" className="form-control form-control-sm" placeholder="Add new checklist item..." value={newChecklistItem} onChange={e => setNewChecklistItem(e.target.value)} />
                  <Button size="sm" type="submit">Add</Button>
                </form>
              </div>
            </div>
          )}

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
