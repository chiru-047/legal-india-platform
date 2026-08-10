import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './DashboardLayout.css';

const AdminLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '', label: 'Dashboard', exact: true },
    { path: '/lawyer-verification', label: 'Lawyer Verification', exact: false },
    { path: '/review-moderation', label: 'Review Moderation', exact: false }
  ];

  return (
    <div className="layout-wrapper">
      <Navbar />

      <div className="mobile-menu-header">
        <strong>Admin Menu</strong>
        <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
        </button>
      </div>

      <div className="dashboard-layout">
        <div className={`sidebar-wrapper admin-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
          <div style={{ padding: '2rem 1.5rem' }}>
            <h5 style={{ marginBottom: '1.5rem', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', letterSpacing: '1px' }}>
              Admin Portal
            </h5>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {navItems.map((item, index) => (
                <li key={index}>
                  <NavLink 
                    to={`/admin${item.path}`} 
                    end={item.exact}
                    style={({ isActive }) => ({
                      display: 'block',
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      color: isActive ? '#fff' : 'rgba(255,255,255,0.8)',
                      backgroundColor: isActive ? 'var(--primary-color)' : 'transparent',
                      textDecoration: 'none',
                      fontWeight: isActive ? '600' : '500',
                      transition: 'all 0.2s ease'
                    })}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
