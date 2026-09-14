import React, { useState } from 'react';
import { Bot, Search, FileText } from 'lucide-react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';
import api from '../services/api';
import { useNotification } from '../context/NotificationContext';
import ReactMarkdown from 'react-markdown';

const CourtOrderViewer = ({ order, onDelete, onDownload }) => {
  const { notifyError } = useNotification();
  const [question, setQuestion] = useState('');
  const [askResponse, setAskResponse] = useState(null);
  const [asking, setAsking] = useState(false);

  if (!order) return null;

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return notifyError('Please enter a question');
    
    setAsking(true);
    setAskResponse(null);

    try {
      const res = await api.post('/intelligence/ask-court-order', {
        courtOrderId: order._id,
        question
      });
      setAskResponse(res.data);
    } catch (err) {
      notifyError(err.response?.data?.message || 'Failed to ask question about court order');
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="court-order-viewer mt-4 border-top pt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="mb-1 text-primary">{order.originalFileName}</h4>
          <span className="text-muted small">
            Uploaded on {new Date(order.uploadDate).toLocaleDateString()}
          </span>
        </div>
        <div className="d-flex gap-2">
          {onDownload && (
            <Button size="sm" variant="outline-primary" onClick={() => onDownload(order._id)}>
              📄 Download Summary PDF
            </Button>
          )}
          {onDelete && (
            <Button size="sm" variant="danger" onClick={() => onDelete(order._id)}>
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* Hearing Summary */}
      <Card title="Today's Hearing Summary" className="mb-4 bg-light border-0 shadow-sm">
        <p className="mb-0 fs-5">{order.aiSummary?.hearingSummary || 'No summary available.'}</p>
      </Card>

      <div className="container-fluid px-0">
        <div className="row g-4">
        {/* What Happened & Directions */}
        <div className="col-12 col-lg-12 col-xl-6">
          <Card title="What Happened Today?" className="h-100">
            {order.aiSummary?.whatHappened && order.aiSummary.whatHappened.length > 0 ? (
              <ul className="list-group list-group-flush">
                {order.aiSummary.whatHappened.map((item, idx) => (
                  <li key={idx} className="list-group-item bg-transparent px-0">
                    ✅ {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">Not specified.</p>
            )}
          </Card>
        </div>

        <div className="col-12 col-lg-12 col-xl-6">
          <Card title="Important Court Directions" className="h-100 border-primary">
            {order.aiSummary?.courtDirections && order.aiSummary.courtDirections.length > 0 ? (
              <ul className="list-group list-group-flush">
                {order.aiSummary.courtDirections.map((dir, idx) => (
                  <li key={idx} className="list-group-item bg-transparent px-0 fw-medium">
                    ⚡ {dir}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">No specific directions found.</p>
            )}
          </Card>
        </div>
        
        {/* Terminology & Important Dates */}
        <div className="col-12 col-lg-12 col-xl-8">
          <Card title="Court Terminology Explained" className="h-100">
            {order.courtTerminology && order.courtTerminology.length > 0 ? (
              <div className="d-flex flex-column gap-3">
                {order.courtTerminology.map((termObj, idx) => (
                  <div key={idx} className="p-3 border rounded bg-light">
                    <h5 className="text-primary mb-2 fw-bold">{termObj.term}</h5>
                    <p className="mb-0 text-muted">{termObj.explanation}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted">No complex terms detected.</p>
            )}
          </Card>
        </div>

        <div className="col-12 col-lg-12 col-xl-4">
          <Card title="Important Dates" className="h-100 bg-light">
            {order.importantDates && order.importantDates.length > 0 ? (
              <ul className="list-unstyled mb-0">
                {order.importantDates.map((d, idx) => (
                  <li key={idx} className="mb-3 border-bottom pb-2">
                    <span className="d-block text-muted small text-uppercase">{d.label}</span>
                    <strong className="fs-5 text-primary">{d.dateValue}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">No dates mentioned.</p>
            )}
          </Card>
        </div>

        {/* Ask This Court Order Section */}
        <div className="col-12">
          <Card title="Ask This Court Order" className="border-primary border-2 shadow-sm">
            <p className="text-muted mb-4">
              Ask any question specific to this court order document, and our AI will extract the answer for you.
            </p>
            <form onSubmit={handleAsk} className="mb-4">
              <div className="d-flex gap-3 align-items-center">
                <div className="position-relative flex-grow-1">
                  <div className="position-absolute top-50 translate-middle-y ms-3 text-primary">
                    <Search size={20} />
                  </div>
                  <input 
                    type="text" 
                    className="form-control form-control-lg bg-light border-primary-subtle ps-5" 
                    placeholder="e.g. When is the next hearing date?"
                    value={question}
                    onChange={e => setQuestion(e.target.value)}
                    style={{ fontSize: '1rem', borderRadius: '0.5rem' }}
                    required
                  />
                </div>
                <Button type="submit" variant="primary" disabled={asking} style={{ height: '48px', padding: '0 24px', borderRadius: '0.5rem', fontWeight: '500' }}>
                  {asking ? 'Analyzing...' : 'Ask AI'}
                </Button>
              </div>
            </form>

            {askResponse && (
              <div className="mt-4 p-4 border rounded shadow-sm" style={{ backgroundColor: '#f8fcff', borderColor: '#b6d4fe' }}>
                <div className="d-flex align-items-center mb-3 border-bottom pb-3">
                  <div className="bg-primary rounded d-flex align-items-center justify-content-center text-white me-3 shadow-sm" style={{width: '36px', height: '36px'}}>
                    <Bot size={20} />
                  </div>
                  <h6 className="mb-0 fw-bold text-primary fs-5">AI Answer</h6>
                </div>
                
                <div className="markdown-body text-dark mb-4 lh-lg" style={{ fontSize: '1rem' }}>
                  <ReactMarkdown>{askResponse.answer}</ReactMarkdown>
                </div>
                
                <div className="border-top pt-3">
                  <small className="text-muted fw-bold d-block mb-2 text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>Source Document:</small>
                  <span className="badge bg-white text-primary border border-primary-subtle px-3 py-2 fw-medium d-flex align-items-center d-inline-flex gap-2 shadow-sm">
                    <FileText size={14} />
                    {askResponse.source}
                  </span>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Questions to ask lawyer */}
        <div className="col-12">
          <Card title="Questions To Ask Your Lawyer" className="bg-primary text-white" style={{ color: 'white' }}>
            {order.suggestedQuestions && order.suggestedQuestions.length > 0 ? (
              <ol className="mb-0 fs-5 text-white" style={{ color: 'white' }}>
                {order.suggestedQuestions.map((q, idx) => (
                  <li key={idx} className="mb-2" style={{ color: 'white' }}>{q}</li>
                ))}
              </ol>
            ) : (
              <p className="text-white">No questions generated.</p>
            )}
          </Card>
        </div>
        </div>
      </div>

      <div className="alert alert-warning mt-4 text-center border-0 small">
        <i className="me-2">⚠️</i>
        {order.aiConfidenceNote}
      </div>
    </div>
  );
};

export default CourtOrderViewer;
