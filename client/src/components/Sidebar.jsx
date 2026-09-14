import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = ({ links, basePath = '' }) => {
  const { logout } = useAuth();
  const location = useLocation();
  const [openMenus, setOpenMenus] = React.useState({});

  const toggleMenu = (label) => {
    setOpenMenus(prev => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <aside className="sidebar-container">
      <div className="sidebar-nav">
        <ul className="sidebar-list">
          {links.map((link, index) => {
            if (link.subLinks) {
              const isAnyChildActive = link.subLinks.some(subLink => 
                subLink.exact 
                  ? location.pathname === `${basePath}${subLink.path}`
                  : location.pathname.startsWith(`${basePath}${subLink.path}`)
              );
              const isOpen = openMenus[link.label] || isAnyChildActive;

              return (
                <li key={index} className="sidebar-item has-submenu">
                  <div 
                    className={`sidebar-link submenu-toggle ${isAnyChildActive ? 'active-parent' : ''}`}
                    onClick={() => toggleMenu(link.label)}
                  >
                    {link.icon && <span className="sidebar-icon">{link.icon}</span>}
                    <span className="flex-grow-1">{link.label}</span>
                    <i className={`bi bi-chevron-${isOpen ? 'up' : 'down'} submenu-icon`}></i>
                  </div>
                  
                  <div className={`submenu-container ${isOpen ? 'open' : ''}`}>
                    <ul className="sidebar-list submenu-list">
                      {link.subLinks.map(subLink => {
                        const isActive = subLink.exact 
                          ? location.pathname === `${basePath}${subLink.path}`
                          : location.pathname.startsWith(`${basePath}${subLink.path}`);
                          
                        return (
                          <li key={subLink.path} className="sidebar-item">
                            {subLink.disabled ? (
                              <span className="sidebar-link disabled" title="Coming Soon">
                                {subLink.icon && <span className="sidebar-icon">{subLink.icon}</span>}
                                {subLink.label}
                                <span className="coming-soon-badge">Soon</span>
                              </span>
                            ) : (
                              <NavLink 
                                to={`${basePath}${subLink.path}`}
                                className={`sidebar-link ${isActive ? 'active' : ''}`}
                                end={subLink.exact}
                              >
                                {subLink.icon && <span className="sidebar-icon">{subLink.icon}</span>}
                                {subLink.label}
                              </NavLink>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </li>
              );
            }

            // Normal link
            const isActive = link.exact 
              ? location.pathname === `${basePath}${link.path}`
              : location.pathname.startsWith(`${basePath}${link.path}`);
              
            return (
              <li key={link.path || index} className="sidebar-item">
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
