import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Card from './Card';
import Button from './Button';
import Loader from './Loader';
import { useNotification } from '../context/NotificationContext';

const HearingUpdates = ({ matterId }) => {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  const [date, setDate] = useState('');
  const [court, setCourt] = useState('');
  const [summary, setSummary] = useState('');
  const [nextHearingDate, setNextHearingDate] = useState('');
  const [status, setStatus] = useState('Scheduled');
  
  const { notifySuccess, notifyError } = useNotification();

  useEffect(() => {
    fetchUpdates();
  }, [matterId]);

  const fetchUpdates = async () => {
    try {
      const res = await api.get(`/lawyer/legal-matters/${matterId}/hearing-updates`);
      setUpdates(res.data || []);
    } catch (err) {
      notifyError('Failed to fetch hearing updates');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/lawyer/legal-matters/${matterId}/hearing-updates`, { 
        date, court, summary, nextHearingDate, status 
      });
      notifySuccess('Hearing Update added successfully');
      setUpdates([res.data, ...updates]);
      setShowForm(false);
      // Reset form
      setDate(''); setCourt(''); setSummary(''); setNextHearingDate(''); setStatus('Scheduled');
    } catch (err) {
      notifyError('Failed to add hearing update');
    }
  };

  return (
    <Card title="Hearing Updates" className="h-100 border-primary">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-muted small">Record hearing proceedings.</span>
        <Button size="sm" variant="outline-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Update'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 bg-light p-3 rounded border">
          <div className="row g-2 mb-2">
            <div className="col-12 col-md-6">
              <label className="form-label small mb-0">Hearing Date</label>
              <input type="date" className="form-control form-control-sm" value={date} onChange={e => setDate(e.target.value)} required />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label small mb-0">Court/Judge</label>
              <input type="text" className="form-control form-control-sm" placeholder="e.g., High Court, Court Room 3" value={court} onChange={e => setCourt(e.target.value)} required />
            </div>
          </div>
          <div className="mb-2">
            <label className="form-label small mb-0">Proceeding Summary</label>
            <textarea className="form-control form-control-sm" rows="3" placeholder="What happened today?" value={summary} onChange={e => setSummary(e.target.value)} required ></textarea>
          </div>
          <div className="row g-2 mb-3">
             <div className="col-12 col-md-6">
              <label className="form-label small mb-0">Next Hearing Date</label>
              <input type="date" className="form-control form-control-sm" value={nextHearingDate} onChange={e => setNextHearingDate(e.target.value)} />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label small mb-0">Status</label>
              <select className="form-select form-select-sm" value={status} onChange={e => setStatus(e.target.value)}>
                <option value="Scheduled">Scheduled</option>
                <option value="Concluded">Concluded</option>
                <option value="Adjourned">Adjourned</option>
              </select>
            </div>
          </div>
          <Button type="submit" size="sm">Save Hearing Update</Button>
        </form>
      )}

      {loading ? <Loader /> : updates.length === 0 ? (
        <p className="text-muted small fst-italic text-center py-3">No hearing updates recorded.</p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {updates.map(update => (
            <div key={update._id} className="border p-3 rounded border-start border-4 border-primary">
              <div className="d-flex justify-content-between mb-2">
                <strong>{new Date(update.date).toLocaleDateString()} - {update.court}</strong>
                <span className={`badge ${update.status === 'Adjourned' ? 'bg-warning' : 'bg-success'}`}>{update.status}</span>
              </div>
              <p className="small mb-2">{update.summary}</p>
              {update.nextHearingDate && (
                <div className="text-primary small fw-bold">
                  📅 Next Hearing: {new Date(update.nextHearingDate).toLocaleDateString()}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default HearingUpdates;
