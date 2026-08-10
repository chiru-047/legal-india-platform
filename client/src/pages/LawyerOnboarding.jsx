import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Button from '../components/Button';
import { validators } from '../utils/validators';
import { PRACTICE_AREAS } from '../constants/practiceAreas';

const LawyerOnboarding = () => {
  const { user, checkAuth } = useAuth();
  const { notifySuccess, notifyError } = useNotification();
  const navigate = useNavigate();
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  
  const [selectedPracticeAreas, setSelectedPracticeAreas] = useState([]);

  const togglePracticeArea = (area) => {
    setSelectedPracticeAreas(prev => 
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    );
  };

  const onSubmit = async (data) => {
    if (selectedPracticeAreas.length === 0) {
      notifyError('Please select at least one practice area');
      return;
    }

    try {
      const payload = {
        ...data,
        practiceAreas: selectedPracticeAreas,
        isProfileComplete: true
      };
      
      await api.put('/lawyers/profile', payload);
      
      notifySuccess('Profile completed successfully!');
      
      // Refresh user in context
      await checkAuth();
      navigate('/lawyer');
      
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to complete profile');
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: '700px' }}>
      <PageHeader 
        title="Complete Your Professional Profile" 
        subtitle="We need a few more details to set up your public lawyer profile."
      />
      
      <Card>
        <form onSubmit={handleSubmit(onSubmit)}>
          <h4 className="mb-3">Professional Credentials</h4>
          <div className="row">
            <div className="col-12 col-md-6">
              <Input 
                label="Bar Council Registration Number *" 
                placeholder="e.g. D/123/2010"
                error={errors.barCouncilNumber?.message}
                {...register('barCouncilNumber', { validate: { required: validators.isRequired } })} 
              />
            </div>
            <div className="col-12 col-md-6">
              <Input 
                label="Years of Experience *" 
                type="number"
                min="0"
                placeholder="e.g. 5"
                error={errors.yearsOfExperience?.message}
                {...register('yearsOfExperience', { 
                  validate: { required: validators.isRequired } 
                })} 
              />
            </div>
          </div>

          <h4 className="mb-3 mt-4">Location</h4>
          <div className="row">
            <div className="col-12 col-md-6">
              <Input 
                label="State *" 
                placeholder="e.g. Delhi"
                error={errors.state?.message}
                {...register('state', { validate: { required: validators.isRequired } })} 
              />
            </div>
            <div className="col-12 col-md-6">
              <Input 
                label="City *" 
                placeholder="e.g. New Delhi"
                error={errors.city?.message}
                {...register('city', { validate: { required: validators.isRequired } })} 
              />
            </div>
          </div>
          
          <Input 
            label="Office Address" 
            placeholder="Full office address"
            {...register('officeAddress')} 
          />

          <h4 className="mb-3 mt-4">Practice Details</h4>
          
          <div className="mb-3">
            <label className="d-block mb-2" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Practice Areas * (Select all that apply)</label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '4px' }}>
              {PRACTICE_AREAS.map(area => (
                <label key={area} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer', marginRight: '1rem' }}>
                  <input 
                    type="checkbox" 
                    checked={selectedPracticeAreas.includes(area)}
                    onChange={() => togglePracticeArea(area)}
                  />
                  {area}
                </label>
              ))}
            </div>
          </div>

          <div className="row">
            <div className="col-12 col-md-6">
              <Input 
                label="Languages Spoken" 
                placeholder="e.g. English, Hindi (Comma separated)"
                error={errors.languages?.message}
                {...register('languages', { validate: { required: validators.isRequired } })} 
              />
            </div>
            <div className="col-12 col-md-6">
              <Input 
                label="Consultation Fee (₹)" 
                type="number"
                min="0"
                placeholder="e.g. 1000"
                error={errors.consultationFee?.message}
                {...register('consultationFee')} 
              />
            </div>
          </div>

          <Textarea 
            label="Biography" 
            placeholder="Tell clients about yourself, your approach, and your background."
            rows={4}
            {...register('biography')} 
          />
          
          <Textarea 
            label="Education & Qualifications" 
            placeholder="e.g. LLB - Delhi University (2010), LLM - NALSAR (2012)"
            rows={3}
            {...register('education')} 
          />

          <div className="mt-4 d-flex justify-content-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Complete Profile'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default LawyerOnboarding;
