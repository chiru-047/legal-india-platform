import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Button from './Button';
import Loader from './Loader';
import { useNotification } from '../context/NotificationContext';
import MatterTimeline from './MatterTimeline';

const AIInsightsPanel = ({ matter, onUpdate }) => {
  const [activeTab, setActiveTab] = useState('summary');
  const [loading, setLoading] = useState(false);
  const [insightData, setInsightData] = useState(matter.lastAiSummary || '');
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useNotification();

  const handleAction = async (endpoint, updateLocalState = true) => {
    setLoading(true);
    setInsightData('');
    try {
      const res = await api.post(`/legal-matters/${matter._id}/${endpoint}`);
      if (updateLocalState) {
        setInsightData(res.data);
      }
      notifySuccess('AI Analysis complete.');
      if (onUpdate) onUpdate(); // Refresh parent to get updated timestamps
    } catch (err) {
      notifyError('Failed to generate AI insights.');
    } finally {
      setLoading(false);
    }
  };

  const handleChat = () => {
    navigate(`/citizen/ai-assistant?matterId=${matter._id}`);
  };

  return (
    <div className="ai-insights-panel border rounded shadow-sm bg-white overflow-hidden mt-4">
      <div className="bg-light border-bottom p-3 d-flex justify-content-between align-items-center">
        <h5 className="mb-0 text-primary d-flex align-items-center gap-2">
          <span>✨</span> AI Matter Intelligence
        </h5>
        <div className="d-flex gap-2">
          <Button size="sm" variant="outline-primary" onClick={handleChat}>
            💬 Chat with AI about this Matter
          </Button>
        </div>
      </div>

      <div className="d-flex flex-wrap border-bottom bg-light px-2 pt-2 gap-1">
        <button 
          className={`btn btn-sm ${activeTab === 'summary' ? 'btn-white border-bottom-0 fw-bold pb-2' : 'btn-light text-muted'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
          onClick={() => { setActiveTab('summary'); setInsightData(matter.lastAiSummary || ''); }}
        >
          Summary
        </button>
        <button 
          className={`btn btn-sm ${activeTab === 'evidence' ? 'btn-white border-bottom-0 fw-bold pb-2' : 'btn-light text-muted'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
          onClick={() => { setActiveTab('evidence'); setInsightData(''); }}
        >
          Evidence Analysis
        </button>
        <button 
          className={`btn btn-sm ${activeTab === 'procedure' ? 'btn-white border-bottom-0 fw-bold pb-2' : 'btn-light text-muted'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
          onClick={() => { setActiveTab('procedure'); setInsightData(''); }}
        >
          Procedure Guide
        </button>
        <button 
          className={`btn btn-sm ${activeTab === 'questions' ? 'btn-white border-bottom-0 fw-bold pb-2' : 'btn-light text-muted'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
          onClick={() => { setActiveTab('questions'); setInsightData(''); }}
        >
          Suggested Questions
        </button>
        <button 
          className={`btn btn-sm ${activeTab === 'timeline' ? 'btn-white border-bottom-0 fw-bold pb-2' : 'btn-light text-muted'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
          onClick={() => setActiveTab('timeline')}
        >
          Timeline
        </button>
      </div>

      <div className="p-4" style={{ minHeight: '300px' }}>
        {loading ? (
          <div className="d-flex flex-column align-items-center justify-content-center h-100 py-5">
            <Loader />
            <p className="mt-3 text-muted">AI is analyzing your matter...</p>
          </div>
        ) : activeTab === 'timeline' ? (
          <MatterTimeline matter={matter} />
        ) : !insightData ? (
          <div className="text-center py-5">
            <p className="text-muted mb-3">No insights generated yet for this view.</p>
            <Button onClick={() => {
              const endpointMap = {
                'summary': 'summary',
                'evidence': 'evidence-analysis',
                'procedure': 'procedure-guide',
                'questions': 'question-suggestions'
              };
              handleAction(endpointMap[activeTab]);
            }}>
              Generate {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </Button>
          </div>
        ) : (
          <div className="ai-markdown-content" style={{ fontSize: '0.95rem' }}>
            <ReactMarkdown>{insightData}</ReactMarkdown>
            <div className="mt-4 pt-3 border-top text-end">
              <Button size="sm" variant="outline" onClick={() => {
                const endpointMap = {
                  'summary': 'summary',
                  'evidence': 'evidence-analysis',
                  'procedure': 'procedure-guide',
                  'questions': 'question-suggestions'
                };
                handleAction(endpointMap[activeTab]);
              }}>
                Regenerate
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIInsightsPanel;
