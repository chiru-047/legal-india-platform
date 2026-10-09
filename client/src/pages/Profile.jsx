import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Button from '../components/Button';
import Avatar from '../components/Avatar';
import { validators } from '../utils/validators';
import { fileValidator } from '../utils/fileValidator';
import './Profile.css';

const Profile = () => {
  const { user, setUser } = useAuth();
  const { notifySuccess, notifyError } = useNotification();
  const [profilePicFile, setProfilePicFile] = useState(null);
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      fullName: user?.fullName || '',
      phone: user?.phone || '',
      telegramChatId: user?.telegramChatId || '',
    }
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    const validationError = fileValidator(file);
    
    if (validationError) {
      notifyError(validationError);
      return;
    }
    
    setProfilePicFile(file);
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      formData.append('fullName', data.fullName);
      formData.append('phone', data.phone);
      if (data.telegramChatId) formData.append('telegramChatId', data.telegramChatId);
      
      if (user.role === 'citizen') {
        if (data.address) formData.append('address', data.address);
        if (data.dateOfBirth) formData.append('dateOfBirth', data.dateOfBirth);
      }

      if (profilePicFile) {
        formData.append('profilePicture', profilePicFile);
      }

      // API expects multipart/form-data when updating profile picture
      const response = await api.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setUser(response.user);
      notifySuccess('Profile updated successfully');
      setProfilePicFile(null); // Reset file input preview
    } catch (error) {
      notifyError('Failed to update profile');
    }
  };

  return (
    <div className="profile-container">
      <PageHeader title="My Profile" subtitle="Manage your account settings" />
      
      <div className="profile-grid">
        <Card className="profile-card">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="profile-picture-section">
              <Avatar 
                src={profilePicFile ? URL.createObjectURL(profilePicFile) : (user?.profilePicture ? (import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000') + user.profilePicture : null)} 
                alt={user?.fullName} 
                size="lg" 
              />
              <div className="file-input-wrapper">
                <Button variant="outline" size="sm" type="button" onClick={() => document.getElementById('profilePic').click()}>
                  Change Picture
                </Button>
                <input 
                  type="file" 
                  id="profilePic" 
                  style={{ display: 'none' }} 
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </div>
            </div>

            <Input 
              label="Email Address" 
              value={user?.email || ''} 
              disabled 
              className="mt-4"
              title="Email cannot be changed"
            />
            
            <Input 
              label="Full Name" 
              error={errors.fullName?.message}
              {...register('fullName', { validate: { required: validators.isRequired } })} 
            />

            <Input 
              label="Phone Number" 
              placeholder="Enter your phone number"
              error={errors.phone?.message}
              {...register('phone')} 
            />

            <div className="mb-3">
              <Input 
                label="Telegram Chat ID (for Alerts)" 
                placeholder="e.g. 123456789"
                error={errors.telegramChatId?.message}
                {...register('telegramChatId')}
              />
              <div style={{ fontSize: '0.75rem', color: '#6c757d', marginTop: '-0.5rem' }}>
                <a href="https://t.me/userinfobot" target="_blank" rel="noreferrer">Find your Chat ID here</a> (Send /start to the bot)
              </div>
            </div>
            
            {user.role === 'citizen' && (
              <>
                <Input 
                  label="Date of Birth" 
                  type="date"
                  error={errors.dateOfBirth?.message}
                  {...register('dateOfBirth')} 
                />
                <Textarea 
                  label="Address" 
                  placeholder="Enter your full residential address"
                  rows={3}
                  error={errors.address?.message}
                  {...register('address')} 
                />
              </>
            )}

            <div className="profile-actions">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
