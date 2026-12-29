import React, { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import './DashboardLayout.css';

const LawyerLayout = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (loading) return <Loader fullScreen />;

  if (!user || user.role !== 'lawyer') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const navItems = [
    { path: '', label: 'Dashboard', exact: true },
    { path: '/calendar', label: 'Calendar', exact: false },
    { path: '/appointments', label: 'Consultations', exact: false },
    { path: '/video-consultations', label: 'Video Consultations', exact: false },
    { path: '/messages', label: 'Messages', exact: false },
    { path: '/clients', label: 'My Clients', exact: false },
    { path: '/matters', label: 'Assigned Matters', exact: false },
    { path: '/shared-documents', label: 'Shared Documents', exact: false },
    { path: '/profile', label: 'My Profile', exact: false },
  ];

  return (
    <div className="layout-wrapper">
      <Navbar />

      <div className="mobile-menu-header">
        <strong>Lawyer Menu</strong>
        <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
        </button>
      </div>

      <div className="dashboard-layout">
        <div className={`sidebar-wrapper ${mobileMenuOpen ? 'open' : ''}`}>
          <Sidebar links={navItems} basePath="/lawyer" title="Lawyer Workspace" />
        </div>
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default LawyerLayout;
