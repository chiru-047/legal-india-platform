import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import { validators } from '../utils/validators';

const Login = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const user = await login(data);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'lawyer') navigate('/lawyer');
      else navigate('/citizen');
    } catch (error) {
      // Error is handled by context toaster
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', padding: '2rem 1rem' }}>
      <Card title="Login to Legal India">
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
            {isSubmitting ? 'Logging in...' : 'Login'}
          </Button>
        </form>
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
          Don't have an account? <Link to="/register">Register here</Link>
        </div>
      </Card>
    </div>
  );
};

export default Login;
