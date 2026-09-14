import React, { useState, useEffect } from 'react';
import { Bot, FileText } from 'lucide-react';
import api from '../services/api';
import Card from './Card';
import Button from './Button';
import Loader from './Loader';
import EmptyState from './EmptyState';
import Textarea from './Textarea';
import { useNotification } from '../context/NotificationContext';
import ReactMarkdown from 'react-markdown';

const AskDocumentsPanel = ({ legalMatterId }) => {
  const { notifyError } = useNotification();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [question, setQuestion] = useState('');
  
  const [asking, setAsking] = useState(false);
  const [response, setResponse] = useState(null);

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

  const handleSelectAll = () => {
    setSelectedDocs(documents.map(d => d._id));
  };

  const handleClearAll = () => {
    setSelectedDocs([]);
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (selectedDocs.length === 0) {
      return notifyError('Please select at least one document.');
    }
    if (!question.trim()) {
      return notifyError('Please enter a question.');
    }

    setAsking(true);
    setResponse(null);

    try {
      const res = await api.post('/intelligence/ask-documents', {
        documentIds: selectedDocs,
        question
      });
      setResponse(res.data);
    } catch (err) {
      notifyError(err.response?.data?.message || 'Failed to ask documents');
    } finally {
      setAsking(false);
    }
  };

  if (loading) return <Card title="Ask My Documents"><div className="py-4 text-center"><Loader /></div></Card>;

  if (documents.length === 0) return (
    <Card title="Ask My Documents">
      <EmptyState 
        title="No Documents Available" 
        description="Upload documents to this matter first before you can ask questions about them."
      />
    </Card>
  );

  return (
    <Card title="Ask My Documents" className="mb-4">
      <p className="text-muted small mb-4">
        Select one or more documents and ask a question. The AI will read the selected documents and answer your question based strictly on their contents.
      </p>
      
      <div className="row g-4">
        <div className="col-12 col-md-5 border-end">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0 fw-semibold text-dark">Select Documents</h5>
            <div className="d-flex gap-2">
              <Button size="sm" variant="outline-primary" onClick={handleSelectAll} style={{ padding: '0.3rem 0.75rem', fontSize: '0.85rem' }}>Select All</Button>
              <Button size="sm" variant="outline-secondary" onClick={handleClearAll} disabled={selectedDocs.length === 0} style={{ padding: '0.3rem 0.75rem', fontSize: '0.85rem' }}>Clear</Button>
            </div>
          </div>
          <div className="d-flex flex-column gap-3 pe-2" style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {documents.map(doc => {
              const isSelected = selectedDocs.includes(doc._id);
              return (
                <div 
                  key={doc._id}
                  onClick={() => toggleDocSelection(doc._id)}
                  className={`d-flex justify-content-between align-items-start p-3 rounded border ${isSelected ? 'border-primary shadow-sm' : 'border-opacity-25'}`}
                  style={{ 
                    cursor: 'pointer', 
                    transition: 'all 0.2s ease', 
                    userSelect: 'none',
                    backgroundColor: isSelected ? 'rgba(13, 110, 253, 0.04)' : '#f8f9fa',
                    borderColor: isSelected ? '' : 'var(--bs-border-color)'
                  }}
                >
                  <div className="d-flex align-items-start gap-3 w-100">
                    <input 
                      type="checkbox" 
                      className="form-check-input flex-shrink-0 m-0" 
                      checked={isSelected}
                      readOnly
                      style={{ cursor: 'pointer', width: '1.25rem', height: '1.25rem', marginTop: '0.15rem' }}
                    />
                    <div className="d-flex flex-column" style={{ minWidth: 0 }}>
                      <div className={`fw-medium mb-1 ${isSelected ? 'text-primary' : 'text-dark'}`} style={{ wordBreak: 'break-word', lineHeight: '1.4' }}>
                        {doc.documentName}
                      </div>
                      <div className={`small ${isSelected ? 'text-primary opacity-75' : 'text-muted'}`}>
                        {doc.category}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="col-12 col-md-7">
          <form onSubmit={handleAsk}>
            <Textarea 
              label="Your Question"
              name="question"
              placeholder="e.g. What is the penalty mentioned in the agreement?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
              rows={4}
              className="mb-3"
            />
            <Button type="submit" variant="primary" disabled={asking || selectedDocs.length === 0} fullWidth={false}>
              {asking ? 'Analyzing Documents...' : 'Ask AI'}
            </Button>
          </form>

          {response && (
            <div className="mt-4 p-4 border rounded shadow-sm" style={{ backgroundColor: '#f8fcff', borderColor: '#b6d4fe' }}>
              <div className="d-flex align-items-center mb-3 border-bottom pb-3">
                <div className="bg-primary rounded d-flex align-items-center justify-content-center text-white me-3 shadow-sm" style={{width: '36px', height: '36px'}}>
                  <Bot size={20} />
                </div>
                <h6 className="mb-0 fw-bold text-primary fs-5">AI Answer</h6>
              </div>
              
              <div className="markdown-body text-dark mb-4 lh-lg" style={{ fontSize: '1rem' }}>
                <ReactMarkdown>{response.answer}</ReactMarkdown>
              </div>
              
              <div className="border-top pt-3">
                <small className="text-muted fw-bold d-block mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Sources Referenced:</small>
                <div className="d-flex flex-wrap gap-2">
                  {response.sources && response.sources.map((src, idx) => (
                    <span key={idx} className="badge bg-white text-primary border border-primary-subtle px-3 py-2 fw-medium d-flex align-items-center gap-1 shadow-sm">
                      <FileText size={14} />
                      <span className="text-truncate" style={{ maxWidth: '250px' }}>{src}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default AskDocumentsPanel;
