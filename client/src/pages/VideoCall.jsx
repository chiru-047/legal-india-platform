import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { useAuth } from '../context/AuthContext';
import { PhoneOff } from 'lucide-react';

const VideoCall = () => {
  const { caseId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleEndCall = () => {
    // If they opened it in a new tab, closing the tab is better.
    // Otherwise go back
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      window.close();
      // fallback if window.close doesn't work
      navigate(user?.role === 'lawyer' ? '/lawyer/messages' : '/citizen/messages');
    }
  };

  return (
    <div className="d-flex flex-column w-100" style={{ height: 'calc(100vh - 76px)', backgroundColor: '#000', overflow: 'hidden' }}>
      <div className="bg-dark text-white p-3 d-flex justify-content-between align-items-center shadow-sm">
        <h5 className="mb-0 fw-bold">Legal India Secure Video Consultation</h5>
        <button 
          onClick={handleEndCall}
          className="btn btn-danger d-flex align-items-center fw-bold px-4 py-2"
          style={{ borderRadius: '8px' }}
        >
          <PhoneOff size={18} className="me-2" /> End Call
        </button>
      </div>
      <div className="flex-grow-1" style={{ position: 'relative' }}>
        <JitsiMeeting
          domain="jitsi.riot.im"
          roomName={`LegalIndia_Case_${caseId}`}
          configOverwrite={{
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            prejoinPageEnabled: false,
            prejoinConfig: {
              enabled: false
            }
          }}
          interfaceConfigOverwrite={{
            DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            DEFAULT_LOGO_URL: ''
          }}
          userInfo={{
            displayName: user?.fullName || user?.name || "Legal India User"
          }}
          onApiReady={(externalApi) => {
            externalApi.executeCommand('subject', 'Secure Legal Consultation');
            externalApi.addListener('videoConferenceLeft', handleEndCall);
          }}
          getIFrameRef={(iframeRef) => {
            iframeRef.style.height = '100%';
            iframeRef.style.width = '100%';
            iframeRef.style.border = 'none';
          }}
        />
      </div>
    </div>
  );
};

export default VideoCall;
