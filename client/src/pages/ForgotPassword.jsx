import React from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { validators } from '../utils/validators';

const ForgotPassword = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting }, isSubmitSuccessful } = useForm();

  const onSubmit = async (data) => {
    // Simulate API call
    return new Promise(resolve => setTimeout(resolve, 1000));
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', padding: '2rem 1rem' }}>
      <Card title="Reset Password">
        {isSubmitSuccessful ? (
          <div className="success-message text-center">
            <p>If an account exists for that email, we have sent password reset instructions.</p>
            <Link to="/login" className="mt-4 d-inline-block">Return to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <p className="mb-4 text-muted">Enter your email address and we'll send you a link to reset your password.</p>
            <Input 
              label="Email Address" 
              type="email" 
              placeholder="Enter your email"
              error={errors.email?.message}
              {...register('email', { 
                validate: {
                  required: validators.isRequired,
                  isEmail: validators.isEmail
                }
              })} 
            />
            <Button type="submit" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
};

export default ForgotPassword;
