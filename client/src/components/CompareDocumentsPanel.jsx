import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Card from './Card';
import Button from './Button';
import Loader from './Loader';
import EmptyState from './EmptyState';
import { useNotification } from '../context/NotificationContext';

const CompareDocumentsPanel = ({ legalMatterId }) => {
  const { notifyError } = useNotification();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [comparing, setComparing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState(null);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const res = await api.get(`/documents?caseId=${legalMatterId}`);
        setDocuments(res.data || []);
      } catch (err) {
        console.error('Error fetching documents:', err);
      } finally {
        setLoading(false);
      }
    };
    if (legalMatterId) fetchDocuments();
  }, [legalMatterId]);

  const toggleDocSelection = (id) => {
    if (selectedDocs.includes(id)) {
      setSelectedDocs(selectedDocs.filter(d => d !== id));
    } else {
      setSelectedDocs([...selectedDocs, id]);
    }
  };

  const handleCompare = async () => {
    if (selectedDocs.length < 2) {
      return notifyError('Please select at least two documents to compare.');
    }

    setComparing(true);
    setComparisonResult(null);

    try {
      const res = await api.post('/intelligence/compare-documents', {
        documentIds: selectedDocs
      });
      setComparisonResult(res.data);
    } catch (err) {
      notifyError(err.response?.data?.message || 'Failed to compare documents');
    } finally {
      setComparing(false);
    }
  };

  if (loading) return <Card title="Compare Documents"><div className="py-4 text-center"><Loader /></div></Card>;

  if (documents.length < 2) return (
    <Card title="Compare Documents">
      <EmptyState 
        title="Not Enough Documents" 
        description="You need at least two documents uploaded to this matter to use the comparison feature."
      />
    </Card>
  );

  return (
    <Card title="AI Document Comparison" className="mb-4 border-primary border-2">
      <p className="text-muted small mb-4">
        Select two or more documents to compare. Our AI will analyze them and highlight commonalities, differences, and key dates.
      </p>
      
      <div className="row">
        <div className="col-md-5 border-end">
          <h5 className="mb-3 fw-semibold text-dark">Select Documents (Min 2)</h5>
          <div className="d-flex flex-column gap-3 max-h-300 overflow-auto pr-2 mb-3">
            {documents.map(doc => {
              const isSelected = selectedDocs.includes(doc._id);
              return (
                <div 
                  key={doc._id} 
                  className={`d-flex justify-content-between align-items-start p-3 rounded border ${isSelected ? 'border-primary shadow-sm' : 'border-opacity-25'}`}
                  style={{ 
                    cursor: 'pointer', 
                    transition: 'all 0.2s ease', 
                    userSelect: 'none',
                    backgroundColor: isSelected ? 'rgba(13, 110, 253, 0.04)' : '#f8f9fa',
                    borderColor: isSelected ? '' : 'var(--bs-border-color)'
                  }}
                  onClick={() => toggleDocSelection(doc._id)}
                >
                  <div className="d-flex align-items-start gap-3 w-100">
                    <input 
                      className="form-check-input flex-shrink-0 m-0" 
                      type="checkbox" 
                      id={`comp-doc-${doc._id}`}
                      checked={isSelected}
                      readOnly
                      style={{ cursor: 'pointer', width: '1.25rem', height: '1.25rem', marginTop: '0.15rem' }}
                    />
                    <div className="d-flex flex-column" style={{ minWidth: 0 }}>
                      <label className="fw-medium mb-1 cursor-pointer w-100 d-block" htmlFor={`comp-doc-${doc._id}`} style={{ wordBreak: 'break-word', lineHeight: '1.4' }}>
                        {doc.documentName}
                      </label>
                      <div className={`small ${isSelected ? 'text-primary opacity-75' : 'text-muted'}`}>
                        {doc.category}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <Button 
            variant="primary" 
            fullWidth 
            onClick={handleCompare}
            disabled={comparing || selectedDocs.length < 2}
          >
            {comparing ? 'Comparing...' : 'Compare Selected'}
          </Button>
        </div>
        
        <div className="col-md-7">
          {comparisonResult ? (
            <div className="d-flex flex-column gap-3">
              <div className="p-3 bg-light rounded border">
                <h6 className="text-primary border-bottom pb-2 mb-2">Summary</h6>
                <p className="small mb-0">{comparisonResult.summary}</p>
              </div>

              <div className="p-3 bg-success bg-opacity-10 rounded border border-success">
                <h6 className="text-success border-bottom border-success pb-2 mb-2">Commonalities</h6>
                {comparisonResult.commonalities && comparisonResult.commonalities.length > 0 ? (
                  <ul className="mb-0 small ps-3">
                    {comparisonResult.commonalities.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                ) : <span className="small text-muted">None found.</span>}
              </div>

              <div className="p-3 bg-danger bg-opacity-10 rounded border border-danger">
                <h6 className="text-danger border-bottom border-danger pb-2 mb-2">Differences</h6>
                {comparisonResult.differences && comparisonResult.differences.length > 0 ? (
                  <ul className="mb-0 small ps-3">
                    {comparisonResult.differences.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                ) : <span className="small text-muted">None found.</span>}
              </div>

              <div className="p-3 bg-info bg-opacity-10 rounded border border-info">
                <h6 className="text-info border-bottom border-info pb-2 mb-2">Key Dates Extracted</h6>
                {comparisonResult.keyDates && comparisonResult.keyDates.length > 0 ? (
                  <ul className="mb-0 small ps-3">
                    {comparisonResult.keyDates.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                ) : <span className="small text-muted">No dates found.</span>}
              </div>
            </div>
          ) : (
            <div className="h-100 d-flex align-items-center justify-content-center text-muted">
              <div className="text-center">
                <i className="bi bi-file-diff fs-1 mb-2"></i>
                <p>Select documents and click compare to see the results here.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default CompareDocumentsPanel;
