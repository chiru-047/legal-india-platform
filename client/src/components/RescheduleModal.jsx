import React, { useState } from 'react';
import api from '../services/api';
import Button from './Button';
import { useNotification } from '../context/NotificationContext';

const RescheduleModal = ({ appointmentId, role, onClose, onSuccess }) => {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useNotification();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/appointments/${appointmentId}/reschedule`, { date, time, reason });
      notifySuccess('Reschedule request sent');
      onSuccess();
    } catch (err) {
      notifyError('Failed to reschedule');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="modal-backdrop fade show"></div>
      <div className="modal fade show d-block" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Request Reschedule</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label small fw-bold">New Date</label>
                    <input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} required />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-bold">New Time</label>
                    <input type="time" className="form-control" value={time} onChange={e => setTime(e.target.value)} required />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="form-label small fw-bold">Reason (Optional)</label>
                  <textarea className="form-control" rows="2" value={reason} onChange={e => setReason(e.target.value)}></textarea>
                </div>
                <div className="d-grid">
                  <Button type="submit" disabled={saving}>{saving ? 'Submitting...' : 'Submit Request'}</Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RescheduleModal;
