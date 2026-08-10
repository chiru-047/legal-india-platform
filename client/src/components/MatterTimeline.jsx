import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './MatterTimeline.css';

const MatterTimeline = ({ matter }) => {
  const [courtOrders, setCourtOrders] = useState([]);
  const [hearingUpdates, setHearingUpdates] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (matter) {
      Promise.all([
        api.get(`/legal-matters/${matter._id}/court-orders`),
        api.get(`/lawyer/legal-matters/${matter._id}/hearing-updates`).catch(() => ({ data: { data: [] } })), // gracefully fail if not lawyer
        api.get(`/appointments/citizen`).catch(() => api.get('/appointments/lawyer')) // we can just pull user's appointments and filter client side for simplicity, or ideally a new endpoint. 
      ])
      .then(([ordersRes, hearingsRes, apptRes]) => {
        setCourtOrders(ordersRes.data || []);
        setHearingUpdates(hearingsRes.data || []);
        
        // Filter appointments for this specific matter
        const allAppts = apptRes.data?.data || [];
        setAppointments(allAppts.filter(a => a.legalMatterId?._id === matter._id || a.legalMatterId === matter._id));
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
    }
  }, [matter]);

  if (!matter || loading) return <p className="text-muted small">Loading timeline...</p>;

  // Generate timeline events
  const events = [];
  
  if (matter.createdAt) {
    events.push({
      date: new Date(matter.createdAt),
      title: 'Legal Matter Created',
      description: `Drafted as ${matter.caseType}`,
      icon: '📝'
    });
  }
  
  if (matter.filingDate) {
    events.push({
      date: new Date(matter.filingDate),
      title: 'Officially Filed',
      description: `Filed in ${matter.courtName || 'Court'}`,
      icon: '🏛️'
    });
  }

  if (matter.lastAiAnalysisDate) {
    events.push({
      date: new Date(matter.lastAiAnalysisDate),
      title: 'AI Analysis Completed',
      description: 'AI reviewed the matter and documents.',
      icon: '✨'
    });
  }

  // Add Court Orders to timeline
  courtOrders.forEach(order => {
    events.push({
      date: new Date(order.uploadDate),
      title: 'Court Order Uploaded',
      description: `AI analyzed: ${order.originalFileName}`,
      icon: '⚖️'
    });
  });

  // Add Hearing Updates to timeline
  hearingUpdates.forEach(update => {
    events.push({
      date: new Date(update.date),
      title: `Hearing at ${update.court}`,
      description: update.summary + (update.nextHearingDate ? ` (Next: ${new Date(update.nextHearingDate).toLocaleDateString()})` : ''),
      icon: '🏛️'
    });
  });

  // Add Appointments to timeline
  appointments.forEach(app => {
    // Add requested event
    events.push({
      date: new Date(app.createdAt),
      title: 'Consultation Requested',
      description: `Requested a ${app.appointmentMode} consultation for ${app.purpose}.`,
      icon: '📅'
    });

    if (app.status === 'Accepted' || app.status === 'Completed') {
      events.push({
        date: new Date(app.updatedAt), // Simplification: using updatedAt for the acceptance time
        title: 'Consultation Accepted',
        description: `Scheduled for ${new Date(app.confirmedDate).toLocaleDateString()} at ${app.confirmedTime}`,
        icon: '✅'
      });
    }

    if (app.status === 'Completed') {
      events.push({
        date: new Date(app.updatedAt),
        title: 'Consultation Completed',
        description: app.summary || 'Consultation took place.',
        icon: '🤝'
      });
    }
  });

  // Sort chronologically (oldest first or newest first depending on preference, let's do oldest first to show progression)
  events.sort((a, b) => a.date - b.date);

  return (
    <div className="matter-timeline">
      {events.length === 0 ? (
        <p className="text-muted small">No timeline events recorded yet.</p>
      ) : (
        <div className="timeline-container">
          {events.map((evt, idx) => (
            <div key={idx} className="timeline-item">
              <div className="timeline-icon">{evt.icon}</div>
              <div className="timeline-content">
                <div className="timeline-date">{evt.date.toLocaleDateString()}</div>
                <div className="timeline-title">{evt.title}</div>
                <div className="timeline-desc">{evt.description}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MatterTimeline;
