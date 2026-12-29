import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion, useScroll, useTransform } from 'framer-motion';
import Button from './Button';
import Avatar from './Avatar';
import NotificationCenter from './NotificationCenter';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    return scrollY.onChange((latest) => {
      setIsScrolled(latest > 50);
    });
  }, [scrollY]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'lawyer') return '/lawyer';
    return '/citizen';
  };

  const isHome = location.pathname === '/';

  return (
    <motion.nav 
      className={`navbar ${isScrolled ? 'scrolled' : ''} ${!isHome ? 'not-home' : ''}`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        backgroundColor: isScrolled || !isHome ? 'var(--surface-color)' : 'transparent',
        boxShadow: isScrolled || !isHome ? 'var(--shadow-sm)' : 'none',
        borderBottom: isScrolled || !isHome ? '1px solid var(--border-light)' : '1px solid transparent',
        backdropFilter: isScrolled || !isHome ? 'blur(10px)' : 'none',
        position: 'fixed',
        width: '100%',
        top: 0,
        zIndex: 50,
        transition: 'background-color 0.3s, box-shadow 0.3s'
      }}
    >
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <img src="/logo.jpg" alt="Legal India Logo" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary-color)' }} />
          <span>Legal India</span>
        </Link>
        <ul className="navbar-menu">
          <li><Link to="/">Home</Link></li>
          {isAuthenticated && <li><Link to="/lawyers">Find a Lawyer</Link></li>}
          <li><Link to="/about">About</Link></li>
          
          {isAuthenticated ? (
            <>
              <li><Link to={getDashboardLink()}>Dashboard</Link></li>
              <li><Link to="/profile">Profile</Link></li>
              <li className="navbar-user">
                <Avatar 
                  src={user.profilePicture ? (import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000') + user.profilePicture : null} 
                  alt={user.fullName} 
                  size="sm" 
                />
                <span className="navbar-username">{user.fullName}</span>
              </li>
              <li>
                <NotificationCenter />
              </li>
              <li>
                <Button variant="outline" size="sm" onClick={handleLogout}>Logout</Button>
              </li>
            </>
          ) : (
            <>
              <li><Link to="/login">Login</Link></li>
              <li>
                <Link to="/register">
                  <Button size="sm">Register</Button>
                </Link>
              </li>
            </>
          )}
          <li>
            <button 
              onClick={toggleTheme} 
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '1.2rem',
                cursor: 'pointer',
                marginLeft: '1rem',
                padding: '0.25rem'
              }}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </li>
        </ul>
      </div>
    </motion.nav>
  );
};

export default Navbar;
