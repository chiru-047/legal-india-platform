import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Button from './Button';
import { Send, MessageSquare, CheckCheck, Check, MessageCircle, Pencil, Trash2, X, Trash, Video } from 'lucide-react';
import { JitsiMeeting } from '@jitsi/react-sdk';
import './ChatBox.css';

const ChatBox = ({ caseId, isLawyer }) => {
  const { user } = useAuth();
  const { notifyError, notifySuccess } = useNotification();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const scrollContainerRef = useRef(null);
  const prevMessagesLength = useRef(0);

  useEffect(() => {
    prevMessagesLength.current = 0;
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, [caseId]);

  useEffect(() => {
    if (messages && messages.length > prevMessagesLength.current) {
      scrollToBottom();
      prevMessagesLength.current = messages.length;
    }
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await api.get(`/chat/${caseId}`);
      setMessages(res.data || []);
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
      if (res.data) {
        setMessages((prev) => [...(prev || []), res.data]);
      }
      setNewMessage('');
    } catch (err) {
      notifyError('Failed to send message');
    }
  };

  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  };

  const handleDeleteMessage = async (msgId) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await api.delete(`/chat/${msgId}`);
      setMessages(prev => prev.filter(m => m._id !== msgId));
      notifySuccess('Message deleted');
    } catch (err) {
      notifyError('Failed to delete message');
    }
  };

  const handleClearChat = async () => {
    if (!window.confirm('Are you sure you want to clear this entire conversation? This action cannot be undone.')) return;
    try {
      await api.delete(`/chat/clear/${caseId}`);
      setMessages([]);
      notifySuccess('Chat cleared successfully');
    } catch (err) {
      notifyError('Failed to clear chat');
    }
  };

  const startEdit = (msg) => {
    setEditingId(msg._id);
    setEditContent(msg.content);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editContent.trim()) return;
    try {
      const res = await api.put(`/chat/${editingId}`, { content: editContent });
      setMessages(prev => prev.map(m => m._id === editingId ? res.data : m));
      setEditingId(null);
      setEditContent('');
      notifySuccess('Message updated');
    } catch (err) {
      notifyError('Failed to update message');
    }
  };

  if (loading) {
    return <div className="p-4 text-center text-muted">Loading chat...</div>;
  }

  return (
    <div className="w-100 d-flex flex-column bg-transparent" style={{ height: '100%', overflow: 'hidden' }}>
      <div className="bg-white border-bottom py-3 px-4 d-flex align-items-center justify-content-between shadow-sm" style={{ zIndex: 10 }}>
        <h5 className="mb-0 fw-bold d-flex align-items-center">
          <MessageCircle className="text-primary me-2" size={24} /> Messages
        </h5>
        <div className="d-flex align-items-center gap-2">
          <button 
            onClick={async () => {
              try {
                await api.post(`/chat/${caseId}`, { content: '🎥 I have started a video call. Please click the "Video Call" button to join me.' });
                // Force an immediate fetch so it shows up for the sender instantly
                fetchMessages();
              } catch (err) {
                console.error('Failed to notify about video call', err);
              }
              const url = user?.role === 'lawyer' ? `/lawyer/video-call/${caseId}` : `/citizen/video-call/${caseId}`;
              window.open(url, '_blank');
            }}
            style={{ 
              backgroundColor: '#198754', 
              color: '#ffffff', 
              border: 'none', 
              padding: '8px 16px', 
              borderRadius: '6px', 
              cursor: 'pointer', 
              fontWeight: 'bold',
              boxShadow: '0 2px 4px rgba(25,135,84,0.2)'
            }}
            className="d-flex align-items-center hover-opacity"
            title="Start Video Call"
          >
            <Video size={16} className="me-2" /> Video Call
          </button>
          {messages.length > 0 && (
            <button 
              onClick={handleClearChat}
              style={{ 
                backgroundColor: '#dc3545', 
                color: '#ffffff', 
                border: 'none', 
                padding: '8px 16px', 
                borderRadius: '6px', 
                cursor: 'pointer', 
                fontWeight: 'bold',
                boxShadow: '0 2px 4px rgba(220,53,69,0.2)'
              }}
              className="d-flex align-items-center hover-opacity"
              title="Clear entire chat"
            >
              <Trash size={16} className="me-2" /> Clear Chat
            </button>
          )}
        </div>
      </div>
      
      <div ref={scrollContainerRef} className="flex-grow-1 chat-scroll-container" style={{ backgroundColor: '#efeae2', scrollBehavior: 'smooth', minHeight: 0, width: '100%', boxSizing: 'border-box', overflowY: 'scroll', overflowX: 'hidden', paddingRight: '5px' }}>
        <div className="p-4 d-flex flex-column" style={{ minHeight: '100%', width: '100%', boxSizing: 'border-box' }}>
        {messages.length === 0 ? (
          <div className="text-center text-muted my-auto d-flex flex-column align-items-center">
            <MessageSquare size={48} className="text-light mb-3 opacity-50" />
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const userId = user._id || user.id;
            const senderId = msg.sender._id || msg.sender.id || msg.sender;
            const isMine = String(senderId) === String(userId);
            const timeSinceSent = Date.now() - new Date(msg.createdAt).getTime();
            const isJustSent = timeSinceSent < 2000;
            
            let TickIcon = null;
            if (isMine) {
              if (msg.isRead) {
                TickIcon = <CheckCheck size={16} style={{ color: '#53bdeb' }} className="ms-1" />;
              } else if (!isJustSent) {
                TickIcon = <CheckCheck size={16} className="text-white-50 ms-1" />;
              } else {
                TickIcon = <Check size={16} className="text-white-50 ms-1" />;
              }
            }

            return (
              <div key={msg._id || index} className="w-100 mb-3" style={{ textAlign: isMine ? 'right' : 'left' }}>
                <div className={`d-inline-block p-3 shadow-sm position-relative ${isMine ? 'bg-primary text-white' : 'bg-white text-dark'}`} 
                     style={{ 
                       maxWidth: '75%',
                       minWidth: '150px',
                       textAlign: 'left',
                       borderRadius: isMine ? '15px 15px 0 15px' : '15px 15px 15px 0'
                     }}>
                  
                  {isMine && editingId !== msg._id && (
                    <div className="position-absolute d-flex gap-1" style={{ top: '-10px', right: '-10px', opacity: 0.9, zIndex: 5 }}>
                      <span onClick={() => startEdit(msg)} className="bg-light shadow-sm d-flex align-items-center justify-content-center" style={{ width: '26px', height: '26px', borderRadius: '50%', cursor: 'pointer' }}>
                        <Pencil size={12} className="text-primary" />
                      </span>
                      <span onClick={() => handleDeleteMessage(msg._id)} className="bg-danger shadow-sm d-flex align-items-center justify-content-center" style={{ width: '26px', height: '26px', borderRadius: '50%', cursor: 'pointer' }}>
                        <Trash2 size={12} className="text-white" />
                      </span>
                    </div>
                  )}

                  <div className="fw-bold mb-1" style={{ fontSize: '0.8rem', color: isMine ? '#d0e5ff' : '#007bff' }}>
                    {isMine ? 'You' : msg.sender.fullName}
                  </div>

                  {editingId === msg._id ? (
                    <form onSubmit={handleEditSubmit} className="d-flex align-items-center gap-2 mt-2">
                      <input 
                        type="text" 
                        className="form-control form-control-sm border-0 px-2 py-1" 
                        value={editContent} 
                        onChange={(e) => setEditContent(e.target.value)}
                        autoFocus
                        style={{ minWidth: '100px' }}
                      />
                      <span onClick={handleEditSubmit} className="bg-white shadow-sm d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '28px', height: '28px', borderRadius: '50%', cursor: 'pointer' }}>
                        <Check size={16} color="#198754" />
                      </span>
                      <span onClick={() => setEditingId(null)} className="bg-white shadow-sm d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '28px', height: '28px', borderRadius: '50%', cursor: 'pointer' }}>
                        <X size={16} color="#dc3545" />
                      </span>
                    </form>
                  ) : (
                    <>
                      <div style={{ wordBreak: 'break-word', lineHeight: '1.4', fontSize: '0.95rem' }}>{msg.content}</div>
                      <div className={`mt-1 d-flex align-items-center justify-content-end`} style={{ fontSize: '0.7rem', color: isMine ? 'rgba(255,255,255,0.7)' : '#6c757d', textAlign: 'right' }}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {msg.createdAt !== msg.updatedAt && <span className="ms-1" style={{ fontSize: '0.65rem', fontStyle: 'italic' }}>(edited)</span>}
                        {TickIcon}
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
        </div>
      </div>

      <div className="bg-white p-3 border-top w-100">
        <form onSubmit={handleSendMessage} className="d-flex gap-2 w-100">
          <input
            type="text"
            className="form-control rounded-pill px-4 py-2 border-0 bg-light w-100 flex-grow-1"
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            style={{ boxShadow: 'none' }}
          />
          <button 
            type="submit" 
            className="bg-primary border-0 d-flex align-items-center justify-content-center flex-shrink-0" 
            disabled={!newMessage.trim()} 
            style={{ 
              width: '45px', 
              height: '45px', 
              borderRadius: '50%',
              cursor: !newMessage.trim() ? 'not-allowed' : 'pointer',
              opacity: !newMessage.trim() ? 0.6 : 1
            }}
          >
            <Send size={20} color="#ffffff" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBox;
