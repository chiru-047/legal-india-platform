import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import CourtOrderViewer from '../components/CourtOrderViewer';
import { useNotification } from '../context/NotificationContext';
import { Upload, FileText, X, ChevronDown, ChevronUp } from 'lucide-react';

const CourtOrders = () => {
  const [courtOrders, setCourtOrders] = useState([]);
  const [matters, setMatters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  
  // Upload State
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadMatterId, setUploadMatterId] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMatter, setFilterMatter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'oldest'

  const { notifySuccess, notifyError } = useNotification();

  const fetchCourtOrders = useCallback(async () => {
    setLoading(true);
    try {
      // First, get all legal matters to fetch their court orders
      // In a real app, you'd have a direct endpoint GET /api/court-orders
      // But based on our current routes, we might need to fetch them.
      // Wait, let's just make a new route or fetch them all if we have one.
      // Ah, we don't have GET /api/court-orders for ALL. Let's assume we can add it, or we fetch matters and then fetch orders.
      // Let's add GET /api/court-orders to the backend quickly to make this efficient.
      const res = await api.get('/court-orders');
      let orders = res.data || [];
      
      // Client-side filtering and sorting for simplicity as per requirements
      if (searchTerm) {
        orders = orders.filter(o => o.originalFileName.toLowerCase().includes(searchTerm.toLowerCase()));
      }
      if (filterMatter) {
        orders = orders.filter(o => o.legalMatterId === filterMatter);
      }
      
      orders.sort((a, b) => {
        const dateA = new Date(a.uploadDate).getTime();
        const dateB = new Date(b.uploadDate).getTime();
        return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
      });

      setCourtOrders(orders);
      
      // Fetch matters for the filter dropdown
      const matterRes = await api.get('/cases');
      setMatters(matterRes.data);
      
    } catch (error) {
      console.error('Failed to fetch court orders', error);
      notifyError('Failed to load court orders');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filterMatter, sortOrder, notifyError]);

  useEffect(() => {
    fetchCourtOrders();
  }, [fetchCourtOrders]);

  const handleDelete = async (orderId) => {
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
      const blob = await api.get(`/court-orders/${orderId}/download-summary`, { responseType: 'blob' });
      const fileURL = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = fileURL;
      link.setAttribute('download', `CourtOrder_Summary_${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(fileURL);
    } catch (err) {
      notifyError('Failed to initiate download');
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      notifyError('Please select a file to upload');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('documentFile', uploadFile);
    if (uploadMatterId) {
      formData.append('legalMatterId', uploadMatterId);
    }

    try {
      await api.post('/court-orders/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      notifySuccess('Court order uploaded and analyzed successfully!');
      setUploadFile(null);
      setUploadMatterId('');
      fetchCourtOrders(); // Refresh the list
    } catch (error) {
      console.error('Upload error', error);
      notifyError(error.response?.data?.message || 'Failed to process court order');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <div className="mb-4">
        <PageHeader title="Court Orders" subtitle="Upload, view, and search AI-analyzed court orders across all your matters." />
      </div>

      <Card className="mb-4">
        <h5 className="mb-3">Upload New Court Order</h5>
        <form onSubmit={handleUpload}>
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-5">
              <label className="form-label">Select File</label>
              <div className="d-flex align-items-center">
                <input 
                  type="file" 
                  className="form-control" 
                  accept="application/pdf,image/*"
                  onChange={handleFileChange}
                  id="courtOrderFileInput"
                  style={{ display: 'none' }}
                />
                <button 
                  type="button"
                  className="btn btn-outline-secondary w-100 d-flex justify-content-start align-items-center"
                  onClick={() => document.getElementById('courtOrderFileInput').click()}
                >
                  <Upload size={18} className="me-2" />
                  {uploadFile ? uploadFile.name : 'Choose Court Order PDF...'}
                </button>
                {uploadFile && (
                  <button 
                    type="button" 
                    className="btn btn-link text-danger ms-2 p-0"
                    onClick={() => setUploadFile(null)}
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
            </div>
            
            <div className="col-12 col-md-5">
              <Select 
                label="Link to Legal Matter (Optional)"
                value={uploadMatterId}
                onChange={(e) => setUploadMatterId(e.target.value)}
                options={[
                  { value: '', label: 'None (Standalone)' },
                  ...matters.map(m => ({ value: m._id, label: m.title }))
                ]}
              />
            </div>

            <div className="col-12 col-md-2">
              <button 
                type="submit" 
                className="btn btn-primary w-100"
                disabled={!uploadFile || isUploading}
              >
                {isUploading ? <Loader size="sm" /> : 'Analyze'}
              </button>
            </div>
          </div>
        </form>
      </Card>

      <Card className="mb-4">
        <h5 className="mb-3">Your Court Orders</h5>
        <div className="row g-3">
          <div className="col-12 col-md-4">
            <SearchBar 
              placeholder="Search by file name..." 
              onSearch={setSearchTerm} 
            />
          </div>
          <div className="col-12 col-md-4">
            <Select 
              value={filterMatter}
              onChange={(e) => setFilterMatter(e.target.value)}
              options={[
                { value: '', label: 'All Legal Matters' },
                ...matters.map(m => ({ value: m._id, label: m.title }))
              ]}
            />
          </div>
          <div className="col-12 col-md-4">
            <Select 
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              options={[
                { value: 'newest', label: 'Newest First' },
                { value: 'oldest', label: 'Oldest First' }
              ]}
            />
          </div>
        </div>
      </Card>

      {loading ? (
        <Loader />
      ) : courtOrders.length === 0 ? (
        <EmptyState 
          title="No court orders found" 
          description="You have no court orders matching your search. Go to a Legal Matter to upload one." 
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {courtOrders.map(order => {
            const isExpanded = expandedOrderId === order._id;
            return (
              <div key={order._id} className="bg-white rounded shadow-sm border overflow-hidden">
                {/* Accordion Header */}
                <div 
                  className="p-3 d-flex align-items-center justify-content-between text-dark" 
                  style={{ cursor: 'pointer', transition: 'background-color 0.2s' }}
                  onClick={() => setExpandedOrderId(isExpanded ? null : order._id)}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <div className="d-flex align-items-center gap-3">
                    <div className="bg-primary bg-opacity-10 text-primary p-2 rounded">
                      <FileText size={20} />
                    </div>
                    <div>
                      <h6 className="mb-1 text-primary fw-bold" style={{ fontSize: '1.05rem' }}>{order.originalFileName}</h6>
                      <div className="d-flex gap-2 text-muted" style={{ fontSize: '0.85rem' }}>
                        <span>Uploaded on {new Date(order.uploadDate || order.createdAt).toLocaleDateString()}</span>
                        {order.legalMatterId && (
                          <>
                            <span>•</span>
                            <span>Matter ID: {order.legalMatterId}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="p-2">
                    {isExpanded ? <ChevronUp size={20} className="text-muted" /> : <ChevronDown size={20} className="text-muted" />}
                  </div>
                </div>

                {/* Accordion Body */}
                {isExpanded && (
                  <div className="p-4 border-top bg-white">
                    <CourtOrderViewer 
                      order={order} 
                      onDelete={(id) => {
                        handleDelete(id);
                        if (expandedOrderId === id) setExpandedOrderId(null);
                      }}
                      onDownload={handleDownloadSummary}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CourtOrders;
