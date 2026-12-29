import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import { MessageSquare, X, Send, Trash2 } from 'lucide-react';
import './FloatingChatbot.css';

const FloatingChatbot = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  
  const messagesEndRef = useRef(null);
  const { notifyError } = useNotification();

  // Load history when opened if authenticated
  useEffect(() => {
    if (isOpen && isAuthenticated && messages.length === 0) {
      const initSession = async () => {
        try {
          const res = await api.get('/ai/history');
          if (res.data && res.data.length > 0) {
            const latestSessionId = res.data[0]._id;
            setSessionId(latestSessionId);
            const historyRes = await api.get(`/ai/history?sessionId=${latestSessionId}`);
            setMessages(historyRes.data);
          } else {
            setSessionId(`session_${Date.now()}`);
          }
        } catch (error) {
          console.error('Failed to load history', error);
          setSessionId(`session_${Date.now()}`);
        }
      };
      initSession();
    }
  }, [isOpen, isAuthenticated, messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, loading, isOpen]);

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const textToSend = input;
    const tempUserMsg = { _id: Date.now(), role: 'user', message: textToSend, createdAt: new Date() };
    
    setMessages(prev => [...prev, tempUserMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', {
        message: textToSend,
        sessionId
      });
      setMessages(prev => [...prev, res.data]);
    } catch (error) {
      notifyError('Failed to get response from AI. Please try again.');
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

  // Do not show the floating chatbot on the actual human messaging page or if unauthenticated
  if (!isAuthenticated || location.pathname.includes('/messages')) return null;

  return (
    <div className="floating-chatbot-container">
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <h3>AI Legal Assistant</h3>
            <div className="chatbot-header-actions">
              <button 
                type="button" 
                className="chatbot-icon-btn" 
                onClick={handleClear} 
                title="Clear Chat"
                disabled={messages.length === 0}
              >
                <Trash2 size={18} />
              </button>
              <button 
                type="button" 
                className="chatbot-icon-btn" 
                onClick={() => setIsOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
          </div>
          
          <div className="chatbot-body">
            {messages.length === 0 ? (
              <div className="text-center p-3 text-muted">
                <p>Hello! I am the Legal India AI Assistant.</p>
                <p className="small">Ask me general questions about laws, procedures, or your rights.</p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={msg._id || idx} className={`cb-wrapper ${msg.role}`}>
                  <div className={`cb-bubble ${msg.role}`}>
                    {msg.role === 'model' ? (
                      <ReactMarkdown>{msg.message}</ReactMarkdown>
                    ) : (
                      msg.message
                    )}
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="cb-wrapper model">
                <div className="cb-bubble model cb-typing">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-input-area">
            <form onSubmit={handleSend} className="chatbot-input-form">
              <input 
                type="text" 
                placeholder="Type your question..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
              />
              <button 
                type="submit" 
                className="chatbot-send-btn" 
                disabled={!input.trim() || loading}
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      )}

      {!isOpen && (
        <button 
          className="chatbot-toggle-btn"
          onClick={() => setIsOpen(true)}
          title="Open AI Assistant"
        >
          <MessageSquare size={28} />
        </button>
      )}
    </div>
  );
};

export default FloatingChatbot;
