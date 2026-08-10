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
    consultationFee: ''
  });

  useEffect(() => {
    // Fetch current user details
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/check-auth');
        const profile = res.data.user?.lawyerProfile || {};
        
        setFormData({
          bio: profile.bio || '',
          experienceYears: profile.experienceYears || '',
          practiceAreas: profile.practiceAreas ? profile.practiceAreas.join(', ') : '',
          languages: profile.languages ? profile.languages.join(', ') : '',
          city: profile.city || '',
          state: profile.state || '',
          officeAddress: profile.officeAddress || '',
          consultationFee: profile.consultationFee || ''
        });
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
             <strong>{user.lawyerProfile?.barCouncilNumber || 'Not Provided'}</strong>
             <div className="small text-muted mt-1">This field is read-only. Contact support to change it.</div>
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
