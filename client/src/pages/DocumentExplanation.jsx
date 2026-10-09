import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Button from '../components/Button';
import { useNotification } from '../context/NotificationContext';
import Loader from '../components/Loader';
import '../components/FloatingChatbot.css';
import { FileText, ExternalLink, Trash2 } from 'lucide-react';

const DocumentExplanation = () => {
  const [file, setFile] = useState(null);
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Chat state
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [savedDocs, setSavedDocs] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const messagesEndRef = useRef(null);
  
  const { notifySuccess, notifyError } = useNotification();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchSavedDocs = async () => {
    try {
      const res = await api.get('/ai/saved-documents');
      setSavedDocs(res.data);
    } catch (error) {
      console.error('Failed to fetch saved documents', error);
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, chatLoading]);

  useEffect(() => {
    fetchSavedDocs();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        notifyError('Please upload a valid PDF file.');
        return;
      }
      if (selectedFile.size > 50 * 1024 * 1024) {
        notifyError('File size exceeds 50MB limit.');
        return;
      }
      setFile(selectedFile);
      setExplanation(''); // Reset on new file
      setMessages([]);
      setSessionId('');
      setDocumentId('');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      notifyError('Please select a PDF document to explain.');
      return;
    }

    setLoading(true);
    setExplanation('');
    setMessages([]);
    setDocumentId('');
    setSessionId(`doc_chat_${Date.now()}`);

    const formData = new FormData();
    formData.append('documentFile', file);

    try {
      const res = await api.post('/ai/explain-document', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000
      });
      
      const newExp = res.data.explanation;
      const newSessionId = res.data.sessionId;
      const newDocId = res.data.documentId;
      
      setExplanation(newExp);
      setSessionId(newSessionId);
      setDocumentId(newDocId);
      
      notifySuccess('Document analyzed and saved successfully!');
      fetchSavedDocs(); // Refresh list
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to explain document.');
    } finally {
      setLoading(false);
    }
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || chatLoading) return;

    const textToSend = input;
    const tempUserMsg = { role: 'user', message: textToSend };
    
    setMessages(prev => [...prev, tempUserMsg]);
    setInput('');
    setChatLoading(true);

    try {
      const res = await api.post('/ai/chat', {
        message: textToSend,
        sessionId,
        documentContext: explanation // Send the document summary as context
      });
      setMessages(prev => [...prev, { role: 'model', message: res.data.message }]);
    } catch (error) {
      notifyError('Failed to get response from AI.');
      setMessages(prev => prev.filter(m => m !== tempUserMsg));
    } finally {
      setChatLoading(false);
    }
  };

  const handleSelectSavedDoc = async (doc) => {
    setFile(null);
    setExplanation(doc.aiSummary);
    setSessionId(doc.chatSessionId);
    setDocumentId(doc._id);
    setMessages([]);
    
    // Fetch chat history for this session
    if (doc.chatSessionId) {
      try {
        const res = await api.get(`/ai/history?sessionId=${doc.chatSessionId}`);
        if (res.success && res.data) {
          const history = res.data.map(m => ({
            role: m.role,
            message: m.message
          }));
          setMessages(history);
        }
      } catch (error) {
        console.error('Failed to fetch history', error);
      }
    }
  };

  const handleDeleteDoc = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this document and its chat history?')) return;
    
    try {
      await api.delete(`/ai/saved-documents/${id}`);
      notifySuccess('Document deleted.');
      setSavedDocs(prev => prev.filter(d => d._id !== id));
      if (documentId === id) {
        setExplanation('');
        setSessionId('');
        setDocumentId('');
        setMessages([]);
      }
    } catch (error) {
      notifyError('Failed to delete document.');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      <PageHeader 
        title="AI Document Explainer" 
        subtitle="Upload a legal notice, contract, or court order to get a simple summary and next steps."
      />

      <div className="row g-4">
        <div className="col-12 col-md-5">
          <Card title="Upload Document">
            <form onSubmit={handleUpload}>
              <div className="mb-4 text-center p-4 border rounded bg-light border-dashed">
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
                <input 
                  type="file" 
                  accept=".pdf,image/*" 
                  onChange={handleFileChange} 
                  className="form-control mb-2" 
                  id="pdfUpload"
                />
                <label htmlFor="pdfUpload" className="form-label text-muted small">
                  Supports text-based PDF only. Max 10MB.
                </label>
              </div>
              
              <Button type="submit" fullWidth disabled={!file || loading}>
                {loading ? 'Analyzing...' : 'Explain Document'}
              </Button>
            </form>
            
            <div className="mt-4 pt-3 border-top small text-muted">
              <strong>Note:</strong> The AI extracts text from your PDF to generate a summary. Highly complex or image-only scanned PDFs may not yield accurate results. This does not replace a lawyer's review.
            </div>
          </Card>
          
          <Card title="Saved Documents" className="mt-4">
            {loadingDocs ? (
              <div className="text-center py-3"><Loader /></div>
            ) : savedDocs.length === 0 ? (
              <p className="text-muted small text-center my-3">No saved documents yet.</p>
            ) : (
              <div style={{ maxHeight: '300px', overflowY: 'auto', margin: '-1rem' }}>
                {savedDocs.map(doc => {
                  const isActive = documentId === doc._id;
                  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
                  const baseUrl = apiUrl.replace('/api', '');
                  const fileUrl = `${baseUrl}/uploads/documents/${doc.filePath}`;
                  
                  return (
                    <div 
                      key={doc._id} 
                      className="p-3 border-bottom d-flex justify-content-between align-items-center"
                      style={{ 
                        cursor: 'pointer', 
                        backgroundColor: isActive ? 'var(--primary-color)' : 'transparent',
                        color: isActive ? 'white' : 'var(--text-dark)',
                        transition: 'background-color 0.2s'
                      }}
                      onClick={() => handleSelectSavedDoc(doc)}
                      onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)' }}
                      onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent' }}
                    >
                      <div className="text-truncate me-3 d-flex align-items-center" style={{ flex: 1 }}>
                        <FileText className={`me-2 ${isActive ? 'text-white' : 'text-danger'}`} size={20} />
                        <div>
                          <span style={{ fontWeight: isActive ? 600 : 400 }}>{doc.documentName}</span>
                          <div className={`small mt-1 ${isActive ? 'text-white' : 'text-muted'}`} style={{ opacity: 0.8 }}>
                            {new Date(doc.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      
                      <div className="d-flex gap-3 align-items-center" style={{ flexShrink: 0 }}>
                        <a 
                          href={fileUrl} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          onClick={(e) => e.stopPropagation()}
                          title="Open Document"
                          className={isActive ? 'text-white' : 'text-primary'}
                        >
                          <ExternalLink size={20} />
                        </a>
                        <button 
                          onClick={(e) => handleDeleteDoc(doc._id, e)}
                          title="Delete Document"
                          className={isActive ? 'text-white' : 'text-danger'}
                          style={{ background: 'none', border: 'none', padding: 0 }}
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
        
        <div className="col-12 col-md-7">
          <Card title="AI Analysis">
            {loading ? (
              <div className="d-flex flex-column align-items-center justify-content-center py-5">
                <Loader />
                <p className="mt-3 text-muted">Reading and analyzing document...</p>
              </div>
            ) : explanation ? (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div 
                  className="ai-response p-3 rounded mb-3" 
                  style={{ backgroundColor: 'var(--bg-color)', border: '1px solid var(--border-color)', maxHeight: '300px', overflowY: 'auto', flexShrink: 0 }}
                >
                  <ReactMarkdown>{explanation}</ReactMarkdown>
                </div>
                
                {/* Chat Interface */}
                <div className="chat-container border-top pt-3" style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '250px' }}>
                  <h6 className="mb-3 text-muted">Ask follow-up questions about this document:</h6>
                  
                  <div className="chat-messages flex-grow-1 mb-3 px-2" style={{ maxHeight: '350px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {messages.map((msg, idx) => (
                      <div key={idx} className={`cb-wrapper ${msg.role}`}>
                        <div className={`cb-bubble ${msg.role}`}>
                          {msg.role === 'model' ? <ReactMarkdown>{msg.message}</ReactMarkdown> : msg.message}
                        </div>
                      </div>
                    ))}
                    {chatLoading && (
                      <div className="cb-wrapper model">
                        <div className="cb-bubble model cb-typing" style={{ display: 'inline-flex', padding: '12px' }}>
                          <span className="dot" style={{ animationDelay: '0s' }}></span>
                          <span className="dot" style={{ animationDelay: '0.2s' }}></span>
                          <span className="dot" style={{ animationDelay: '0.4s' }}></span>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                  
                  <form onSubmit={handleChatSubmit} style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', alignItems: 'center' }}>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="e.g., What is the deadline mentioned?" 
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      disabled={chatLoading}
                      style={{ flex: 1 }}
                    />
                    <Button type="submit" disabled={!input.trim() || chatLoading} style={{ flexShrink: 0 }}>
                      <i className="bi bi-send-fill"></i> Send
                    </Button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="d-flex flex-column align-items-center justify-content-center py-5 h-100 text-muted">
                <div style={{ fontSize: '2rem', opacity: 0.5, marginBottom: '1rem' }}>✨</div>
                <p>Upload a document and click "Explain Document" to see the AI analysis here.</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DocumentExplanation;
