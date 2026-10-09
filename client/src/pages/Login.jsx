import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { validators } from '../utils/validators';

const Login = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [tempUserId, setTempUserId] = useState(null);
  const [otp, setOtp] = useState('');

  const onSubmit = async (data) => {
    try {
      const res = await login(data);
      if (res.requires2FA) {
        setTempUserId(res.userId);
        setStep(2);
      } else {
        // Fallback in case old non-2fa logic runs
        const user = res;
        if (user.role === 'admin') navigate('/admin');
        else if (user.role === 'lawyer') navigate('/lawyer');
        else navigate('/citizen');
      }
    } catch (error) {
      // Error is handled by context toaster
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    try {
      const user = await verifyOtp(tempUserId, otp);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'lawyer') navigate('/lawyer');
      else navigate('/citizen');
    } catch (error) {
      // Handled by toaster
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', padding: '2rem 1rem' }}>
      <Card title={step === 1 ? "Login to Legal India" : "Two-Factor Authentication"}>
        {step === 1 ? (
          <form onSubmit={handleSubmit(onSubmit)}>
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
            <Input 
              label="Password" 
              type="password" 
              placeholder="Enter your password"
              error={errors.password?.message}
              {...register('password', { 
                validate: { required: validators.isRequired }
              })} 
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
              <Link to="/forgot-password" style={{ fontSize: '0.875rem' }}>Forgot Password?</Link>
            </div>
            <Button type="submit" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Verifying Credentials...' : 'Login'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <div className="alert alert-info small mb-4">
              We have sent a 6-digit verification code to your email address.
            </div>
            <Input 
              label="Enter OTP" 
              type="text" 
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
              maxLength={6}
            />
            <Button type="submit" fullWidth disabled={isSubmitting || otp.length < 6}>
              {isSubmitting ? 'Verifying...' : 'Verify & Login'}
            </Button>
            <div className="mt-3 text-center">
              <button type="button" className="btn btn-link btn-sm" onClick={() => setStep(1)}>
                &larr; Back to Login
              </button>
            </div>
          </form>
        )}
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
          Don't have an account? <Link to="/register">Register here</Link>
        </div>
      </Card>
    </div>
  );
};

export default Login;
