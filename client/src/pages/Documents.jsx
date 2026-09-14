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
import DocumentSecurityModal from '../components/DocumentSecurityModal';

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
  const [securityModalDoc, setSecurityModalDoc] = useState(null);
  const [versionModalDoc, setVersionModalDoc] = useState(null);
  const [isUploadingVersion, setIsUploadingVersion] = useState(false);
  
  const { notifySuccess, notifyError } = useNotification();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filterCategory) params.append('category', filterCategory);
      if (filterCaseId && filterCaseId !== 'undefined' && filterCaseId !== 'null') {
        params.append('caseId', filterCaseId);
      }

      const [docsRes, casesRes] = await Promise.all([
        api.get(`/documents?${params.toString()}`),
        api.get('/cases') // For the upload dropdown
      ]);
      
      setDocuments(docsRes.data || []);
      setCases(casesRes.data || []);
    } catch (error) {
      console.error('Failed to fetch data', error.response?.data || error.message || error);
      const errMsg = error.response?.data?.message || error.message || 'Unknown error';
      const status = error.response?.status || 'No Status';
      notifyError(`Failed to load: [${status}] ${errMsg}`);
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

  const handleUploadVersion = async (e) => {
    e.preventDefault();
    if (!fileToUpload || !versionModalDoc) {
      notifyError('Please select a file to upload');
      return;
    }
    setIsUploadingVersion(true);
    const formData = new FormData();
    formData.append('documentFile', fileToUpload);

    try {
      await api.post(`/documents/${versionModalDoc._id}/versions`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      notifySuccess('New version uploaded successfully');
      setVersionModalDoc(null);
      setFileToUpload(null);
      fetchDocuments();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to upload new version');
    } finally {
      setIsUploadingVersion(false);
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

  const handleSecureDownload = async (doc, isView = false) => {
    // Graceful fallback for mock documents
    if (doc._id.toString().startsWith('mock')) {
      let ext = '.txt'; // default for mock if no path
      if (doc.filePath && doc.filePath.includes('.')) {
        ext = '.' + doc.filePath.split('.').pop();
      }
      
      let filename = doc.documentName;
      if (!filename.toLowerCase().endsWith(ext.toLowerCase())) {
        filename += ext;
      }
      
      const file = new Blob([doc.mockContent || "This is a mock document."], {type: ext === '.pdf' ? 'application/pdf' : 'text/plain'});
      const url = URL.createObjectURL(file);
      
      if (isView) {
        window.open(url, '_blank');
      } else {
        const element = document.createElement("a");
        element.href = url;
        element.download = filename;
        document.body.appendChild(element);
        element.click();
        element.parentNode.removeChild(element);
      }
      return;
    }

    try {
      const res = await api.get(`/documents/${doc._id}/download`, { responseType: 'blob' });
      
      let ext = '';
      if (doc.filePath && doc.filePath.includes('.')) {
        let cleanPath = doc.filePath;
        if (cleanPath.endsWith('.enc')) {
          cleanPath = cleanPath.slice(0, -4);
        }
        if (cleanPath.includes('.')) {
          ext = '.' + cleanPath.split('.').pop();
        }
      }
      
      let filename = doc.documentName;
      if (ext && !filename.toLowerCase().endsWith(ext.toLowerCase())) {
        filename += ext;
      }
      
      // Set proper MIME type so browser knows how to render it in new tab
      let mimeType = 'application/octet-stream';
      if (ext.toLowerCase() === '.pdf') mimeType = 'application/pdf';
      else if (['.jpg', '.jpeg'].includes(ext.toLowerCase())) mimeType = 'image/jpeg';
      else if (ext.toLowerCase() === '.png') mimeType = 'image/png';
      else if (ext.toLowerCase() === '.txt') mimeType = 'text/plain';

      const fileBlob = new Blob([res], { type: mimeType });
      const url = window.URL.createObjectURL(fileBlob);
      
      if (isView) {
        window.open(url, '_blank');
      } else {
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      }
    } catch (err) {
      notifyError(isView ? 'Failed to view document securely' : 'Failed to download document securely');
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
                  <div className="d-flex justify-content-between text-muted mb-1">
                    <span>Version:</span>
                    <span>v{doc.version || 1}</span>
                  </div>
                  <div className="d-flex justify-content-between text-muted">
                    <span>Uploaded:</span>
                    <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="d-flex flex-column mt-auto pt-3 border-top">
                  <div className="mb-2 d-flex gap-2">
                    <Button 
                      size="sm" 
                      variant="primary" 
                      fullWidth
                      onClick={() => handleSecureDownload(doc, true)}
                    >
                      View
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline-primary" 
                      fullWidth
                      onClick={() => handleSecureDownload(doc, false)}
                    >
                      Download
                    </Button>
                  </div>
                  <div className="mb-2">
                    <Button 
                      size="sm" 
                      variant="outline-success" 
                      fullWidth
                      onClick={() => setSecurityModalDoc(doc)}
                    >
                      Security & Sharing
                    </Button>
                  </div>
                  <div className="mb-2">
                    <Button 
                      size="sm" 
                      variant="outline-secondary" 
                      fullWidth
                      onClick={() => setVersionModalDoc(doc)}
                    >
                      New Version
                    </Button>
                  </div>
                  <div>
                    <Button 
                      size="sm" 
                      variant="outline-danger" 
                      fullWidth
                      onClick={() => setDeleteId(doc._id)}
                    >
                      Delete
                    </Button>
                  </div>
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
      
      <DocumentSecurityModal 
        isOpen={!!securityModalDoc}
        onClose={() => setSecurityModalDoc(null)}
        document={securityModalDoc}
      />
      
      {/* Upload Version Modal */}
      <Modal 
        isOpen={!!versionModalDoc} 
        onClose={() => {
          setVersionModalDoc(null);
          setFileToUpload(null);
        }} 
        title={`Upload New Version - ${versionModalDoc?.documentName}`}
      >
        <form onSubmit={handleUploadVersion}>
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
            <Button variant="outline" type="button" onClick={() => { setVersionModalDoc(null); setFileToUpload(null); }}>Cancel</Button>
            <Button type="submit" disabled={isUploadingVersion || !fileToUpload}>
              {isUploadingVersion ? 'Uploading...' : 'Upload Version'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Documents;
