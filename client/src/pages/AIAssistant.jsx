import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { useNotification } from '../context/NotificationContext';
import { useSearchParams } from 'react-router-dom';
import './AIAssistant.css';

const QUICK_QUESTIONS = [
  "Can I file a consumer complaint?",
  "What documents are required for a consumer case?",
  "What happens if the opposite party does not appear?",
  "Can I fight a case without a lawyer?",
  "What is a legal notice?"
];

const AIAssistant = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [searchParams] = useSearchParams();
  const matterId = searchParams.get('matterId');
  
  const messagesEndRef = useRef(null);
  const { notifyError } = useNotification();

  // Initialize or restore session
  useEffect(() => {
    const initSession = async () => {
      try {
        const res = await api.get('/ai/history');
        if (res.data && res.data.length > 0) {
          // Load the most recent session
          const latestSessionId = res.data[0]._id;
          setSessionId(latestSessionId);
          
          const historyRes = await api.get(`/ai/history?sessionId=${latestSessionId}`);
          setMessages(historyRes.data);
        } else {
          // Generate new session ID
          setSessionId(`session_${Date.now()}`);
        }
      } catch (error) {
        console.error('Failed to load history', error);
        setSessionId(`session_${Date.now()}`);
      }
    };
    initSession();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const text = typeof textToSend === 'string' ? textToSend : input;
    if (!text.trim()) return;

    // Optimistically add user message
    const tempUserMsg = { _id: Date.now(), role: 'user', message: text, createdAt: new Date() };
    setMessages(prev => [...prev, tempUserMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', {
        message: text,
        sessionId,
        matterId
      });
      // Replace with actual server response which contains both messages if needed, or just append AI
      setMessages(prev => [...prev, res.data]);
    } catch (error) {
      notifyError('Failed to get response from AI. Please try again.');
      // Remove optimistic message on failure
      setMessages(prev => prev.filter(m => m._id !== tempUserMsg._id));
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm("Clear this conversation?")) return;
    try {
      await api.delete(`/ai/history?sessionId=${sessionId}`);
      setMessages([]);
      setSessionId(`session_${Date.now()}`);
    } catch (error) {
      notifyError('Failed to clear conversation');
    }
  };

  return (
    <div className="ai-assistant-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <PageHeader 
          title="AI Legal Assistant" 
          subtitle="Ask general questions about laws, procedures, and your rights."
        />
        <Button variant="outline-danger" size="sm" onClick={handleClear} disabled={messages.length === 0}>
          Clear Chat
        </Button>
      </div>

      <Card className="chat-card">
        <div className="chat-window">
          {messages.length === 0 ? (
            <div className="chat-empty-state">
              <div className="ai-icon-large">⚖️</div>
              <h3>How can I help you today?</h3>
              <p className="text-muted text-center mb-4">
                I can explain legal concepts, outline procedures, and guide you on your next steps. <br/>
                <em>Note: I do not provide legal advice.</em>
              </p>
              
              <div className="quick-questions">
                {QUICK_QUESTIONS.map((q, idx) => (
                  <button 
                    key={idx} 
                    className="quick-question-btn"
                    onClick={() => handleSend(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="chat-messages">
              {messages.map((msg, idx) => (
                <div key={msg._id || idx} className={`chat-bubble-wrapper ${msg.role}`}>
                  {msg.role === 'model' && <div className="chat-avatar model-avatar">AI</div>}
                  <div className={`chat-bubble ${msg.role}`}>
                    {msg.role === 'model' ? (
                      <ReactMarkdown>{msg.message}</ReactMarkdown>
                    ) : (
                      msg.message
                    )}
                    <span className="chat-timestamp">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              
              {loading && (
                <div className="chat-bubble-wrapper model">
                  <div className="chat-avatar model-avatar">AI</div>
                  <div className="chat-bubble model typing">
                    <span className="dot"></span>
                    <span className="dot"></span>
                    <span className="dot"></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="chat-input-area border-top pt-3 mt-3">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="d-flex gap-2 align-items-center"
          >
            <div className="flex-grow-1" style={{ marginBottom: 0 }}>
              <Input 
                placeholder="Type your legal question here..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="mb-0"
              />
            </div>
            <Button type="submit" disabled={!input.trim() || loading} style={{ height: '48px' }}>
              Send
            </Button>
          </form>
          <div className="text-center mt-2 small text-muted">
            The AI Legal Assistant provides educational information, not legal advice.
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AIAssistant;
