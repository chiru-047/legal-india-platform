import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Button from './Button';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

const AppointmentModal = ({ lawyer, onClose }) => {
  const { user } = useAuth();
  const [legalMatters, setLegalMatters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const { notifySuccess, notifyError } = useNotification();

  const [formData, setFormData] = useState({
    legalMatterId: '',
    appointmentType: 'Initial Consultation',
    meetingMode: 'Online',
    preferredDate: '',
    preferredTime: '',
    purpose: ''
  });

  useEffect(() => {
    // Fetch citizen's legal matters
    api.get('/cases')
      .then(res => {
        setLegalMatters(res.data || []);
        if (res.data && res.data.length > 0) {
          setFormData(prev => ({ ...prev, legalMatterId: res.data[0]._id }));
        }
      })
      .catch((err) => {
        console.error('FAILED TO LOAD CASES:', err);
        notifyError('Failed to load legal matters');
      })
      .finally(() => setLoading(false));
  }, [notifyError]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.legalMatterId) return notifyError('A Legal Matter must be selected.');
    
    setSaving(true);
    try {
      await api.post('/appointments', {
        lawyerId: lawyer._id,
        ...formData
      });
      notifySuccess('Consultation request sent successfully!');
      window.dispatchEvent(new Event('refresh_notifications'));
      onClose();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to request appointment');
    } finally {
      setSaving(false);
    }
  };

  if (!user || user.role !== 'citizen') return null; // Safety check

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content animate-fade-in-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px', width: '95%' }}>
        <div className="modal-header border-bottom pb-3 mb-4">
          <h4 className="modal-title m-0">Book Consultation with {lawyer.fullName}</h4>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
        </div>
        
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner spinner-md mx-auto mb-3"></div>
            <p className="text-muted">Loading your legal matters...</p>
          </div>
        ) : legalMatters.length === 0 ? (
          <div className="text-center text-muted py-5">
            <i className="bi bi-folder-x fs-1 d-block mb-3"></i>
            <p>You need to create a Legal Matter first.</p>
            <Button className="mt-2" onClick={onClose}>Close</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="form-label fw-bold small text-uppercase letter-spacing-1">Related Legal Matter</label>
              <select name="legalMatterId" className="form-select form-select-lg bg-light" value={formData.legalMatterId} onChange={handleChange} required>
                {legalMatters.map(m => (
                  <option key={m._id} value={m._id}>{m.title}</option>
                ))}
              </select>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-6">
                <label className="form-label fw-bold small text-uppercase letter-spacing-1">Appointment Type</label>
                <select name="appointmentType" className="form-select bg-light" value={formData.appointmentType} onChange={handleChange}>
                  <option>Initial Consultation</option>
                  <option>Follow-up</option>
                  <option>Document Review</option>
                  <option>Court Preparation</option>
                  <option>General Advice</option>
                </select>
              </div>
              <div className="col-12 col-sm-6">
                <label className="form-label fw-bold small text-uppercase letter-spacing-1">Meeting Mode</label>
                <select name="meetingMode" className="form-select bg-light" value={formData.meetingMode} onChange={handleChange}>
                  <option>Online</option>
                  <option>Phone Call</option>
                  <option>Offline</option>
                </select>
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-6">
                <label className="form-label fw-bold small text-uppercase letter-spacing-1">Preferred Date</label>
                <input type="date" name="preferredDate" className="form-control bg-light" value={formData.preferredDate} onChange={handleChange} required />
              </div>
              <div className="col-12 col-sm-6">
                <label className="form-label fw-bold small text-uppercase letter-spacing-1">Preferred Time</label>
                <input type="time" name="preferredTime" className="form-control bg-light" value={formData.preferredTime} onChange={handleChange} required />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label fw-bold small text-uppercase letter-spacing-1">Purpose of Consultation</label>
              <textarea 
                name="purpose" 
                className="form-control bg-light" 
                rows="4" 
                placeholder="Briefly describe what you want to discuss to help the advocate prepare..."
                value={formData.purpose}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            <div className="d-flex justify-content-end gap-2 border-top pt-3 mt-2">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Submitting...' : 'Confirm Request'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AppointmentModal;
