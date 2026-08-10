import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Modal from '../components/Modal';
import Input from '../components/Input';
import ConfirmDialog from '../components/ConfirmDialog';
import { useForm } from 'react-hook-form';
import { DOCUMENT_CATEGORIES } from '../constants/dashboard';
import { useNotification } from '../context/NotificationContext';

const Documents = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialCaseId = queryParams.get('caseId') || '';

  const [documents, setDocuments] = useState([]);
  const [cases, setCases] = useState([]); // Keeps original var names for simplicity, changes UI
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterCaseId, setFilterCaseId] = useState(initialCaseId);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fileToUpload, setFileToUpload] = useState(null);
  
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  
  const { notifySuccess, notifyError } = useNotification();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filterCategory) params.append('category', filterCategory);
      if (filterCaseId) params.append('caseId', filterCaseId);

      const [docsRes, casesRes] = await Promise.all([
        api.get(`/documents?${params.toString()}`),
        api.get('/cases') // For the upload dropdown
      ]);
      
      setDocuments(docsRes.data);
      setCases(casesRes.data);
    } catch (error) {
      console.error('Failed to fetch data', error);
      notifyError('Failed to load documents');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filterCategory, filterCaseId, notifyError]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFileToUpload(e.target.files[0]);
    }
  };

  const handleUpload = async (data) => {
    if (!fileToUpload) {
      notifyError('Please select a file to upload');
      return;
    }

    const formData = new FormData();
    formData.append('documentName', data.documentName);
    formData.append('category', data.category);
    if (data.caseId) {
      formData.append('caseId', data.caseId);
    }
    formData.append('documentFile', fileToUpload);

    try {
      await api.post('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      notifySuccess('Document uploaded successfully');
      setIsModalOpen(false);
      setFileToUpload(null);
      reset();
      fetchDocuments();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to upload document');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/documents/${deleteId}`);
      notifySuccess('Document deleted');
      setDocuments(prev => prev.filter(d => d._id !== deleteId));
    } catch (err) {
      notifyError('Failed to delete document');
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  const getFileIcon = (filePath) => {
    if (filePath.endsWith('.pdf')) return '📄';
    return '🖼️';
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <PageHeader title="Documents" subtitle="Manage your legal documents and evidence" />
        <Button onClick={() => setIsModalOpen(true)}>Upload Document</Button>
      </div>

      <Card className="mb-4">
        <div className="row g-3">
          <div className="col-12 col-md-5">
            <SearchBar 
              placeholder="Search by document name..." 
              onSearch={setSearchTerm} 
            />
          </div>
          <div className="col-12 col-md-3">
            <Select 
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              options={[
                { value: '', label: 'All Categories' },
                ...DOCUMENT_CATEGORIES.map(c => ({ value: c, label: c }))
              ]}
            />
          </div>
          <div className="col-12 col-md-4">
            <Select 
              value={filterCaseId}
              onChange={(e) => setFilterCaseId(e.target.value)}
              options={[
                { value: '', label: 'All Legal Matters' },
                ...cases.map(c => ({ value: c._id, label: c.title }))
              ]}
            />
          </div>
        </div>
      </Card>

      {loading ? (
        <Loader />
      ) : documents.length === 0 ? (
        <EmptyState 
          title="No documents found" 
          description="Upload a document or clear your search filters." 
          actionText="Upload Document"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="row g-4">
          {documents.map(doc => (
            <div key={doc._id} className="col-12 col-md-6 col-lg-4">
              <Card className="h-100">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div className="d-flex align-items-center gap-2" style={{ overflow: 'hidden' }}>
                    <span style={{ fontSize: '1.5rem' }}>{getFileIcon(doc.filePath)}</span>
                    <strong className="text-truncate" title={doc.documentName}>{doc.documentName}</strong>
                  </div>
                </div>
                
                <div className="mb-3 small">
                  <div className="d-flex justify-content-between text-muted mb-1">
                    <span>Category:</span>
                    <Badge variant="info">{doc.category}</Badge>
                  </div>
                  <div className="d-flex justify-content-between text-muted mb-1">
                    <span>Matter:</span>
                    <span className="text-truncate ms-2" style={{ maxWidth: '150px' }}>
                      {doc.caseId ? doc.caseId.title : 'Unassigned'}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between text-muted">
                    <span>Uploaded:</span>
                    <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="d-flex gap-2 mt-auto pt-3 border-top">
                  <a 
                    href={(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000') + doc.filePath} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-outline-primary flex-fill"
                  >
                    View
                  </a>
                  <Button size="sm" variant="outline-danger" onClick={() => setDeleteId(doc._id)}>
                    Delete
                  </Button>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setFileToUpload(null);
          reset();
        }} 
        title="Upload Document"
      >
        <form onSubmit={handleSubmit(handleUpload)}>
          <Input 
            label="Document Name *" 
            placeholder="e.g. Property Registration Paper"
            error={errors.documentName?.message}
            {...register('documentName', { required: 'Document Name is required' })} 
          />
          
          <Select 
            label="Category *" 
            options={[{value:'', label:'Select Category'}, ...DOCUMENT_CATEGORIES.map(c => ({value: c, label: c}))]}
            error={errors.category?.message}
            {...register('category', { required: 'Category is required' })} 
          />
          
          <Select 
            label="Associated Matter (Optional)" 
            options={[{value:'', label:'None'}, ...cases.map(c => ({value: c._id, label: c.title}))]}
            {...register('caseId')} 
          />
          
          <div className="mb-3">
            <label className="form-label" style={{ fontWeight: 500, fontSize: '0.875rem' }}>File (PDF, JPG, PNG) *</label>
            <input 
              type="file" 
              className="form-control" 
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              required
            />
            <div className="form-text">Max size: 10MB</div>
          </div>
          
          <div className="d-flex justify-content-end gap-2 mt-4">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting || !fileToUpload}>
              {isSubmitting ? 'Uploading...' : 'Upload'}
            </Button>
          </div>
        </form>
      </Modal>
      
      <ConfirmDialog 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Document"
        message="Are you sure you want to delete this document? This action cannot be undone."
        confirmText={deleting ? 'Deleting...' : 'Delete'}
      />
    </div>
  );
};

export default Documents;
