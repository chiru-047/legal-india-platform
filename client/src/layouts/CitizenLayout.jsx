import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import './DashboardLayout.css';

const CitizenLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '', label: 'Dashboard', exact: true },
    { path: '/calendar', label: 'Calendar', exact: false },
    { path: '/legal-matters', label: 'My Legal Matters', exact: false },
    { path: '/appointments', label: 'Consultations', exact: false },
    { path: '/video-consultations', label: 'Video Consultations', exact: false },
    { path: '/messages', label: 'Messages', exact: false },
    { 
      label: 'AI Legal Intelligence', 
      subLinks: [
        { path: '/court-orders', label: 'Court Orders AI', exact: false },
        { path: '/ai-explain', label: 'Document Explanation AI', exact: false },
        { path: '/ai-assistant', label: 'Legal Assistant AI', exact: false },
        { path: '/research', label: 'Legal Research', exact: false }
      ]
    },
    { path: '/documents', label: 'Document Security & Access', exact: false },
    { path: '/saved-lawyers', label: 'Saved Lawyers', exact: false },
    { path: '/profile', label: 'My Profile', exact: false },
    { path: '/security', label: 'Account Security', exact: false },
  ];

  return (
    <div className="layout-wrapper">
      <Navbar />
      
      <div className="mobile-menu-header">
        <strong>Citizen Menu</strong>
        <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
        </button>
      </div>

      <div className="dashboard-layout">
        <div className={`sidebar-wrapper ${mobileMenuOpen ? 'open' : ''}`}>
          <Sidebar links={navItems} basePath="/citizen" title="Citizen Workspace" />
        </div>
        
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default CitizenLayout;
