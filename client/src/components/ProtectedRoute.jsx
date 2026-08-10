import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If lawyer and profile is not complete, and they aren't already on the onboarding page
  if (user?.role === 'lawyer' && !user?.isProfileComplete && location.pathname !== '/lawyer/onboarding') {
    return <Navigate to="/lawyer/onboarding" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // Redirect based on user's actual role if they try to access unauthorized route
    if (user?.role === 'admin') return <Navigate to="/admin" replace />;
    if (user?.role === 'lawyer') {
      if (!user?.isProfileComplete) return <Navigate to="/lawyer/onboarding" replace />;
      return <Navigate to="/lawyer" replace />;
    }
    return <Navigate to="/citizen" replace />;
  }

  return children;
};

export default ProtectedRoute;
