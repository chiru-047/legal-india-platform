import React from 'react';
import { useForm } from 'react-hook-form';
import { useParams, Link } from 'react-router-dom';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';

const ResetPassword = () => {
  const { token } = useParams();
  const { register, handleSubmit, formState: { errors, isSubmitting }, watch, isSubmitSuccessful } = useForm();
  
  const password = watch('password');

  const onSubmit = async (data) => {
    // Simulate API call
    return new Promise(resolve => setTimeout(resolve, 1000));
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', padding: '2rem 1rem' }}>
      <Card title="Create New Password">
        {isSubmitSuccessful ? (
          <div className="success-message text-center">
            <p>Your password has been reset successfully.</p>
            <Link to="/login" className="mt-4 d-inline-block">Return to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <Input 
              label="New Password" 
              type="password" 
              placeholder="Enter new password"
              error={errors.password?.message}
              {...register('password', { 
                required: 'Password is required',
                pattern: {
                  value: /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,}$/i,
                  message: 'Must be 8+ chars, with uppercase, lowercase, number, & special char'
                }
              })} 
            />
            <Input 
              label="Confirm New Password" 
              type="password" 
              placeholder="Confirm new password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword', { 
                validate: value => value === password || 'Passwords do not match'
              })} 
            />
            <Button type="submit" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Resetting...' : 'Reset Password'}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
};

export default ResetPassword;
