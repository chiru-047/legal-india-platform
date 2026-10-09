import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Button from './Button';

const ChatBox = ({ caseId, isLawyer }) => {
  const { user } = useAuth();
  const { notifyError, notifySuccess } = useNotification();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, [caseId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await api.get(`/chat/${caseId}`);
      setMessages(res.data.data);
    } catch (err) {
      console.error('Error fetching messages', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const res = await api.post(`/chat/${caseId}`, { content: newMessage });
      setMessages((prev) => [...prev, res.data.data]);
      setNewMessage('');
    } catch (err) {
      notifyError('Failed to send message');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return <div className="p-4 text-center text-muted">Loading chat...</div>;
  }

  return (
    <div className="card shadow-sm h-100 d-flex flex-column">
      <div className="card-header bg-primary text-white py-3">
        <h5 className="card-title mb-0">
          <i className="fas fa-comments me-2"></i> Messages
        </h5>
      </div>
      
      <div className="card-body overflow-auto" style={{ maxHeight: '400px', backgroundColor: '#f8f9fa' }}>
        {messages.length === 0 ? (
          <div className="text-center text-muted my-5">
            <i className="fas fa-comment-slash fa-3x mb-3 text-light"></i>
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMine = msg.sender._id === user._id || msg.sender === user._id;
            return (
              <div key={msg._id || index} className={`d-flex mb-3 ${isMine ? 'justify-content-end' : 'justify-content-start'}`}>
                <div className={`p-3 rounded-3 shadow-sm ${isMine ? 'bg-primary text-white' : 'bg-white border'}`} style={{ maxWidth: '75%' }}>
                  <div className="fw-bold small mb-1" style={{ opacity: 0.8 }}>
                    {isMine ? 'You' : msg.sender.fullName}
                  </div>
                  <div>{msg.content}</div>
                  <div className="text-end mt-1 small" style={{ opacity: 0.7, fontSize: '0.7rem' }}>
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="card-footer bg-white p-3">
        <form onSubmit={handleSendMessage} className="d-flex gap-2">
          <input
            type="text"
            className="form-control rounded-pill px-3"
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <Button type="submit" variant="primary" className="rounded-circle px-3" disabled={!newMessage.trim()}>
            <i className="fas fa-paper-plane"></i>
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ChatBox;
