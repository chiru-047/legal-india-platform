import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import ChatBox from '../components/ChatBox';
import Loader from '../components/Loader';
import { MessageSquare, MoreVertical, Trash, Pin, CheckCircle, Trash2 } from 'lucide-react';

const Messages = () => {
  const { user } = useAuth();
  const { notifyError, notifySuccess } = useNotification();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCaseId, setSelectedCaseId] = useState(null);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [pinnedChats, setPinnedChats] = useState(() => {
    const saved = localStorage.getItem('pinnedChats');
    return saved ? JSON.parse(saved) : [];
  });

  const fetchContacts = async () => {
    try {
      const res = await api.get('/chat/contacts');
      setContacts(res.data || []);
    } catch (err) {
      notifyError('Failed to load chat contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
    const interval = setInterval(fetchContacts, 5000);

    const handleClickOutside = () => setActiveDropdown(null);
    window.addEventListener('click', handleClickOutside);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('click', handleClickOutside);
    };
  }, [notifyError]);

  const sortedContacts = [...contacts].sort((a, b) => {
    const isAPinned = pinnedChats.includes(a.caseId);
    const isBPinned = pinnedChats.includes(b.caseId);
    if (isAPinned && !isBPinned) return -1;
    if (!isAPinned && isBPinned) return 1;
    return new Date(b.latestMessageTime) - new Date(a.latestMessageTime);
  });

  const handleClearChatFromList = async (e, caseId) => {
    e.stopPropagation();
    setActiveDropdown(null);
    if (!window.confirm('Are you sure you want to clear this entire conversation?')) return;
    try {
      await api.delete(`/chat/clear/${caseId}`);
      notifySuccess('Chat cleared successfully');
      fetchContacts();
    } catch (err) {
      notifyError('Failed to clear chat');
    }
  };

  const handlePinChat = (e, caseId) => {
    e.stopPropagation();
    setActiveDropdown(null);
    let newPinned;
    if (pinnedChats.includes(caseId)) {
      newPinned = pinnedChats.filter(id => id !== caseId);
      notifySuccess('Chat unpinned');
    } else {
      newPinned = [...pinnedChats, caseId];
      notifySuccess('Chat pinned to top');
    }
    setPinnedChats(newPinned);
    localStorage.setItem('pinnedChats', JSON.stringify(newPinned));
  };

  const handleMarkAsRead = (e, caseId) => {
    e.stopPropagation();
    setActiveDropdown(null);
    notifySuccess('Chat marked as read');
  };

  const handleDeleteChat = async (e, caseId) => {
    e.stopPropagation();
    setActiveDropdown(null);
    if (!window.confirm('Are you sure you want to delete this chat entirely? It will be removed from your list.')) return;
    try {
      await api.delete(`/chat/clear/${caseId}`); // Backend clears messages
      notifySuccess('Chat deleted successfully');
      // Locally remove from UI so it acts like a "deleted" chat
      setContacts(prev => prev.filter(c => c.caseId !== caseId));
      if (selectedCaseId === caseId) setSelectedCaseId(null);
    } catch (err) {
      notifyError('Failed to delete chat');
    }
  };

  if (loading) return <Loader fullScreen />;

  const isLawyer = user?.role === 'lawyer';

  return (
    <div className="messages-fixed-container">
      <style>
        {`
          @keyframes dropdownFadeIn {
            from {
              opacity: 0;
              transform: translateY(-8px) scale(0.95);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }
          .animated-dropdown {
            animation: dropdownFadeIn 0.15s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            transform-origin: top right;
          }
        `}
      </style>
      <div className="row flex-grow-1 g-0 m-0 h-100" style={{ minHeight: 0, overflow: 'hidden' }}>
        {/* Contact List Side */}
        <div className="col-12 col-md-4 col-lg-3 border-end bg-white" style={{ position: 'relative', zIndex: 10 }}>
          <div className="d-flex flex-column" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
            <div className="p-3 border-bottom bg-light">
              <h5 className="mb-0 fw-bold">Recent Chats</h5>
            </div>
            <div className="list-group list-group-flush flex-grow-1" style={{ overflowY: 'auto', minHeight: 0 }}>
              {sortedContacts.length === 0 ? (
                <div className="p-4 text-center text-muted">
                  No active chats yet. Connect with a {isLawyer ? 'client' : 'lawyer'} to start messaging!
                </div>
              ) : (
                sortedContacts.map(contact => (
                  <div
                    key={contact.caseId}
                    className={`list-group-item list-group-item-action d-flex align-items-center p-3 border-bottom ${selectedCaseId === contact.caseId ? 'bg-light border-primary border-start border-4' : ''}`}
                    onClick={() => setSelectedCaseId(contact.caseId)}
                    style={{ cursor: 'pointer', textAlign: 'left', outline: 'none', position: 'relative', zIndex: activeDropdown === contact.caseId ? 20 : 1 }}
                  >
                    <img 
                      src={contact.contactDp} 
                      alt={contact.contactName} 
                      className="rounded-circle me-3 object-fit-cover shadow-sm flex-shrink-0"
                      style={{ width: '50px', height: '50px' }}
                    />
                    <div className="flex-grow-1 w-100" style={{ minWidth: 0 }}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <div className="d-flex align-items-center" style={{ minWidth: 0 }}>
                          <h6 className="mb-0 fw-bold text-dark text-truncate" style={{ fontSize: '1rem' }}>{contact.contactName}</h6>
                          {pinnedChats.includes(contact.caseId) && (
                            <Pin size={12} className="text-primary ms-2 flex-shrink-0" fill="currentColor" />
                          )}
                        </div>
                        <div className="d-flex align-items-center flex-shrink-0 ms-2">
                          <small className="text-muted" style={{ fontSize: '0.75rem' }}>
                            {new Date(contact.latestMessageTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </small>
                          <div className="ms-2 flex-shrink-0" style={{ width: '24px', height: '24px' }}>
                            <div 
                              className="text-muted d-flex align-items-center justify-content-center" 
                              style={{ width: '24px', height: '24px', borderRadius: '4px', cursor: 'pointer', transition: 'background-color 0.2s' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveDropdown(activeDropdown === contact.caseId ? null : contact.caseId);
                              }}
                              onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.08)'}
                              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                              <MoreVertical size={16} />
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="mb-2 text-secondary w-100" style={{ fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: 0 }}>
                        {contact.latestMessage}
                      </p>
                      <span className="badge bg-light text-secondary border fw-normal d-block mt-2" style={{ fontSize: '0.7rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'left' }}>
                        Case: {contact.caseTitle}
                      </span>
                    </div>
                    {activeDropdown === contact.caseId && (
                      <div 
                        className="bg-white shadow rounded animated-dropdown" 
                        style={{ position: 'absolute', top: '50px', right: '45px', zIndex: 100, minWidth: '160px', width: 'max-content', border: '1px solid rgba(0,0,0,0.1)', overflow: 'hidden' }}
                      >
                        <div 
                          className="text-start d-flex align-items-center text-dark"
                          style={{ cursor: 'pointer', backgroundColor: 'transparent', transition: 'background-color 0.2s', fontSize: '0.85rem', padding: '10px 16px', gap: '10px', whiteSpace: 'nowrap' }}
                          onClick={(e) => handlePinChat(e, contact.caseId)}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f1f1f1'}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <Pin size={15} className="text-secondary" /> <span>{pinnedChats.includes(contact.caseId) ? 'Unpin Chat' : 'Pin Chat'}</span>
                        </div>
                        <div 
                          className="text-start d-flex align-items-center text-dark"
                          style={{ cursor: 'pointer', backgroundColor: 'transparent', transition: 'background-color 0.2s', fontSize: '0.85rem', padding: '10px 16px', gap: '10px', whiteSpace: 'nowrap' }}
                          onClick={(e) => handleMarkAsRead(e, contact.caseId)}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f1f1f1'}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <CheckCircle size={15} className="text-secondary" /> <span>Mark as Read</span>
                        </div>
                        <div style={{ borderTop: '1px solid rgba(0,0,0,0.08)', margin: '4px 0' }}></div>
                        <div 
                          className="text-danger text-start d-flex align-items-center"
                          style={{ cursor: 'pointer', backgroundColor: 'transparent', transition: 'background-color 0.2s', fontSize: '0.85rem', padding: '10px 16px', gap: '10px', whiteSpace: 'nowrap' }}
                          onClick={(e) => handleClearChatFromList(e, contact.caseId)}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8d7da'}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <Trash size={15} /> <span>Clear Chat</span>
                        </div>
                        <div 
                          className="text-danger text-start d-flex align-items-center"
                          style={{ cursor: 'pointer', backgroundColor: 'transparent', transition: 'background-color 0.2s', fontSize: '0.85rem', padding: '10px 16px', gap: '10px', whiteSpace: 'nowrap' }}
                          onClick={(e) => handleDeleteChat(e, contact.caseId)}
                          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8d7da'}
                          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <Trash2 size={15} /> <span>Delete Chat</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Chat Box Side */}
        <div className="col-12 col-md-8 col-lg-9 bg-light" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: '10px', bottom: 0 }}>
            {selectedCaseId ? (
              <ChatBox caseId={selectedCaseId} isLawyer={isLawyer} />
            ) : (
              <div className="d-flex flex-column align-items-center justify-content-center h-100 text-center p-5">
                <MessageSquare size={64} className="text-primary opacity-25 mb-3" />
                <h4 className="text-muted fw-light">Select a conversation to start messaging</h4>
                <p className="text-muted small">Choose from your recent chats on the left panel.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;
