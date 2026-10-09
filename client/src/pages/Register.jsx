import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import { validators } from '../utils/validators';
import { ROLES } from '../constants/roles';

const Register = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting }, watch } = useForm();
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const password = watch('password');
  const selectedRole = watch('role');

  const onSubmit = async (data) => {
    // Exclude confirmPassword before sending to API
    const { confirmPassword, ...submitData } = data;
    try {
      const user = await registerUser(submitData);
      if (user.role === 'lawyer') navigate('/lawyer');
      else navigate('/citizen');
    } catch (error) {
      // Error handled by context toaster
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', padding: '2rem 1rem' }}>
      <Card title="Register for Legal India">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Input 
            label="Full Name" 
            placeholder="Enter your full name"
            error={errors.fullName?.message}
            {...register('fullName', { validate: { required: validators.isRequired } })} 
          />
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
          <Select 
            label="I am registering as a..."
            options={[
              { value: ROLES.CITIZEN, label: 'Citizen (Seeking Legal Help)' },
              { value: ROLES.LAWYER, label: 'Lawyer (Providing Legal Help)' }
            ]}
            error={errors.role?.message}
            {...register('role', { validate: { required: validators.isRequired } })} 
          />
          {selectedRole === ROLES.LAWYER && (
            <Input 
              label="Date of Birth (Required for Secure Lawyer Access)" 
              type="date" 
              error={errors.dateOfBirth?.message}
              {...register('dateOfBirth', { required: 'Date of Birth is required for lawyers' })} 
            />
          )}
          <Input 
            label="Password" 
            type="password" 
            placeholder="Enter a strong password"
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
            label="Confirm Password" 
            type="password" 
            placeholder="Confirm your password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', { 
              validate: value => value === password || 'Passwords do not match'
            })} 
          />
          
          <Button type="submit" fullWidth disabled={isSubmitting} className="mt-4">
            {isSubmitting ? 'Registering...' : 'Register'}
          </Button>
        </form>
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
          Already have an account? <Link to="/login">Login here</Link>
        </div>
      </Card>
    </div>
  );
};

export default Register;
