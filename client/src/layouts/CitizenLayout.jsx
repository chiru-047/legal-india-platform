import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import './DashboardLayout.css';

const CitizenLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '', label: 'Dashboard', exact: true },
    { path: '/legal-matters', label: 'My Legal Matters', exact: false },
    { path: '/appointments', label: 'Consultations', exact: false },
    { path: '/court-orders', label: 'Court Orders AI', exact: false },
    { path: '/ai-explain', label: 'Document Explanation AI', exact: false },
    { path: '/ai-assistant', label: 'Legal Assistant AI', exact: false },
    { path: '/profile', label: 'My Profile', exact: false },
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
