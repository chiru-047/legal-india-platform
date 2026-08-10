import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = ({ links, basePath = '' }) => {
  const { logout } = useAuth();
  const location = useLocation();

  return (
    <aside className="sidebar-container">
      <div className="sidebar-nav">
        <ul className="sidebar-list">
          {links.map(link => {
            // Check if active (exact match for base, or includes for sub-routes if specified)
            const isActive = link.exact 
              ? location.pathname === `${basePath}${link.path}`
              : location.pathname.startsWith(`${basePath}${link.path}`);
              
            return (
              <li key={link.path} className="sidebar-item">
                {link.disabled ? (
                  <span className="sidebar-link disabled" title="Coming Soon">
                    {link.icon && <span className="sidebar-icon">{link.icon}</span>}
                    {link.label}
                    <span className="coming-soon-badge">Soon</span>
                  </span>
                ) : (
                  <NavLink 
                    to={`${basePath}${link.path}`}
                    className={`sidebar-link ${isActive ? 'active' : ''}`}
                    end={link.exact}
                  >
                    {link.icon && <span className="sidebar-icon">{link.icon}</span>}
                    {link.label}
                  </NavLink>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="sidebar-footer">
        <button className="sidebar-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
