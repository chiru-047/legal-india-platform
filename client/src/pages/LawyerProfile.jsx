import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Button from '../components/Button';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const LawyerProfile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { notifySuccess, notifyError } = useNotification();

  const [formData, setFormData] = useState({
    bio: '',
    experienceYears: '',
    practiceAreas: '',
    languages: '',
    city: '',
    state: '',
    officeAddress: '',
    consultationFee: '',
    dateOfBirth: '',
    telegramChatId: ''
  });

  const defaultAvailability = [
    { dayOfWeek: 'Monday', startTime: '09:00', endTime: '17:00', isAvailable: true },
    { dayOfWeek: 'Tuesday', startTime: '09:00', endTime: '17:00', isAvailable: true },
    { dayOfWeek: 'Wednesday', startTime: '09:00', endTime: '17:00', isAvailable: true },
    { dayOfWeek: 'Thursday', startTime: '09:00', endTime: '17:00', isAvailable: true },
    { dayOfWeek: 'Friday', startTime: '09:00', endTime: '17:00', isAvailable: true },
    { dayOfWeek: 'Saturday', startTime: '10:00', endTime: '14:00', isAvailable: false },
    { dayOfWeek: 'Sunday', startTime: '10:00', endTime: '14:00', isAvailable: false }
  ];

  const [availability, setAvailability] = useState(defaultAvailability);

  useEffect(() => {
    // Fetch current user details
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/check-auth');
        const userObj = res.data.user || {};
        
        let dobString = '';
        if (userObj.dateOfBirth) {
          dobString = new Date(userObj.dateOfBirth).toISOString().split('T')[0];
        }

        setFormData({
          bio: userObj.biography || '',
          experienceYears: userObj.yearsOfExperience || '',
          practiceAreas: userObj.practiceAreas ? userObj.practiceAreas.join(', ') : '',
          languages: userObj.languages ? userObj.languages.join(', ') : '',
          city: userObj.city || '',
          state: userObj.state || '',
          officeAddress: userObj.officeAddress || '',
          consultationFee: userObj.consultationFee || '',
          dateOfBirth: dobString,
          telegramChatId: userObj.telegramChatId || ''
        });

        const availRes = await api.get('/lawyer/availability');
        if (availRes.data.data && availRes.data.data.length > 0) {
          // Merge with default to ensure all days exist
          const merged = defaultAvailability.map(defDay => {
            const found = availRes.data.data.find(a => a.dayOfWeek === defDay.dayOfWeek);
            return found ? { ...defDay, ...found } : defDay;
          });
          setAvailability(merged);
        }
      } catch (err) {
        notifyError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [notifyError]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Convert comma separated strings to arrays
      const payload = {
        ...formData,
        practiceAreas: formData.practiceAreas.split(',').map(s => s.trim()).filter(Boolean),
        languages: formData.languages.split(',').map(s => s.trim()).filter(Boolean),
        experienceYears: Number(formData.experienceYears) || 0,
        consultationFee: Number(formData.consultationFee) || 0
      };

      await api.put('/lawyer/profile', payload);
      await api.post('/lawyer/availability', { availability });
      
      notifySuccess('Profile updated successfully');
    } catch (err) {
      notifyError('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="max-w-800 mx-auto">
      <PageHeader title="Professional Profile" subtitle="Update your details to attract the right clients." />
      
      <Card className="border-0 shadow-sm">
        <form onSubmit={handleSubmit}>
          
          <div className="mb-4 bg-light p-3 rounded">
             <span className="d-block text-muted small mb-1">Bar Council Number</span>
             <strong>{user.barCouncilNumber || 'Not Provided'}</strong>
             <div className="small text-muted mt-1">This field is read-only. Contact support to change it.</div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Date of Birth *</label>
            <input 
              type="date" 
              name="dateOfBirth" 
              className="form-control" 
              value={formData.dateOfBirth} 
              onChange={handleChange}
              required
            />
            <div className="form-text">Required. Used to securely lock documents sent to you.</div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Telegram Chat ID (for Alerts)</label>
            <input 
              type="text" 
              name="telegramChatId" 
              className="form-control" 
              value={formData.telegramChatId} 
              onChange={handleChange}
              placeholder="e.g. 123456789"
            />
            <div className="form-text">
              Connect your Telegram to receive instant notifications. <a href="https://t.me/userinfobot" target="_blank" rel="noreferrer">Find your Chat ID here</a> (Click Start to get your ID).
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Professional Biography</label>
            <textarea 
              name="bio" 
              className="form-control" 
              rows="4" 
              value={formData.bio} 
              onChange={handleChange}
              placeholder="Tell clients about your expertise and approach..."
            ></textarea>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-md-6">
              <label className="form-label fw-bold">Experience (Years)</label>
              <input 
                type="number" 
                name="experienceYears" 
                className="form-control" 
                value={formData.experienceYears} 
                onChange={handleChange} 
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label fw-bold">Consultation Fee (₹)</label>
              <input 
                type="number" 
                name="consultationFee" 
                className="form-control" 
                value={formData.consultationFee} 
                onChange={handleChange} 
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Practice Areas (Comma separated)</label>
            <input 
              type="text" 
              name="practiceAreas" 
              className="form-control" 
              value={formData.practiceAreas} 
              onChange={handleChange} 
              placeholder="e.g., Family Law, Criminal Defense, Corporate Law"
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Languages (Comma separated)</label>
            <input 
              type="text" 
              name="languages" 
              className="form-control" 
              value={formData.languages} 
              onChange={handleChange} 
              placeholder="e.g., English, Hindi, Marathi"
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-md-6">
              <label className="form-label fw-bold">City</label>
              <input 
                type="text" 
                name="city" 
                className="form-control" 
                value={formData.city} 
                onChange={handleChange} 
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label fw-bold">State</label>
              <input 
                type="text" 
                name="state" 
                className="form-control" 
                value={formData.state} 
                onChange={handleChange} 
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label fw-bold">Office Address</label>
            <input 
              type="text" 
              name="officeAddress" 
              className="form-control" 
              value={formData.officeAddress} 
              onChange={handleChange} 
            />
          </div>

          <hr className="my-5" />

          <h4 className="mb-4">Working Hours & Availability</h4>
          <div className="bg-light p-4 rounded mb-4">
            {availability.map((day, idx) => (
              <div key={day.dayOfWeek} className="row align-items-center mb-3">
                <div className="col-md-3">
                  <div className="form-check form-switch">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      checked={day.isAvailable} 
                      onChange={(e) => {
                        const newAvail = [...availability];
                        newAvail[idx].isAvailable = e.target.checked;
                        setAvailability(newAvail);
                      }} 
                    />
                    <label className="form-check-label fw-bold">{day.dayOfWeek}</label>
                  </div>
                </div>
                <div className="col-md-4">
                  <input 
                    type="time" 
                    className="form-control form-control-sm" 
                    value={day.startTime} 
                    onChange={(e) => {
                      const newAvail = [...availability];
                      newAvail[idx].startTime = e.target.value;
                      setAvailability(newAvail);
                    }} 
                    disabled={!day.isAvailable} 
                  />
                </div>
                <div className="col-md-1 text-center">to</div>
                <div className="col-md-4">
                  <input 
                    type="time" 
                    className="form-control form-control-sm" 
                    value={day.endTime} 
                    onChange={(e) => {
                      const newAvail = [...availability];
                      newAvail[idx].endTime = e.target.value;
                      setAvailability(newAvail);
                    }} 
                    disabled={!day.isAvailable} 
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="d-flex justify-content-end">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile Updates'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default LawyerProfile;
