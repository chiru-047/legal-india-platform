import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Loader from '../components/Loader';
import { Video, Calendar, User, Briefcase } from 'lucide-react';

const VideoConsultations = () => {
  const { user } = useAuth();
  const { notifyError } = useNotification();
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const res = await api.get('/chat/contacts');
        setContacts(res.data || []);
      } catch (err) {
        notifyError('Failed to load consultation contacts');
      } finally {
        setLoading(false);
      }
    };
    fetchContacts();
  }, [notifyError]);

  if (loading) return <Loader fullScreen />;
  const isLawyer = user?.role === 'lawyer';

  const handleStartCall = async (caseId) => {
    try {
      await api.post(`/chat/${caseId}`, { content: '🎥 I have started a video call. Please click the "Video Call" button to join me.' });
    } catch (err) {
      console.error('Failed to notify about video call', err);
    }
    window.open(`/${isLawyer ? 'lawyer' : 'citizen'}/video-call/${caseId}`, '_blank');
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold mb-1">Video Consultations</h3>
          <p className="text-muted mb-0">Start or join a secure video meeting for your active cases.</p>
        </div>
        <Video size={40} className="text-primary opacity-25" />
      </div>

      {contacts.length === 0 ? (
        <div className="text-center p-5 bg-white rounded-4 shadow-sm">
          <Video size={64} className="text-muted opacity-25 mb-3" />
          <h4 className="text-muted fw-light">No Active Cases Found</h4>
          <p className="text-muted small">You need an active case assigned to a {isLawyer ? 'client' : 'lawyer'} to start a video consultation.</p>
        </div>
      ) : (
        <div className="row g-4">
          {contacts.map((contact) => (
            <div key={contact.caseId} className="col-12 col-md-6 col-lg-4">
              <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '12px', overflow: 'hidden' }}>
                <div className="card-body d-flex flex-column p-4">
                  <div className="d-flex align-items-center mb-3">
                    <img 
                      src={contact.contactDp} 
                      alt={contact.contactName} 
                      className="rounded-circle me-3 object-fit-cover shadow-sm"
                      style={{ width: '60px', height: '60px' }}
                    />
                    <div>
                      <h5 className="fw-bold mb-0 text-dark">{contact.contactName}</h5>
                      <span className="badge mt-1" style={{ backgroundColor: '#e0f2fe', color: '#0284c7', fontSize: '0.75rem', padding: '0.35em 0.65em', borderRadius: '4px' }}>
                        {isLawyer ? 'Client' : 'Lawyer'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <div className="d-flex align-items-start mb-2">
                      <Briefcase size={16} className="text-muted me-2 mt-1 flex-shrink-0" />
                      <span className="text-muted small fw-medium">{contact.caseTitle}</span>
                    </div>
                    <div className="d-flex align-items-center text-muted small">
                      <Calendar size={16} className="me-2" />
                      Last Active: {new Date(contact.latestMessageTime).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="mt-auto">
                    <button 
                      onClick={() => handleStartCall(contact.caseId)}
                      className="btn w-100 fw-bold d-flex align-items-center justify-content-center py-2"
                      style={{ backgroundColor: '#198754', color: '#fff', borderRadius: '8px' }}
                    >
                      <Video size={18} className="me-2" /> Start Video Call
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VideoConsultations;
