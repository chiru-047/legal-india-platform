import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const handleCTA = () => {
    if (isAuthenticated) {
      if (user?.role === 'admin') navigate('/admin');
      else if (user?.role === 'lawyer') navigate('/lawyer');
      else navigate('/citizen');
    } else {
      navigate('/register');
    }
  };

  return (
    <section className="hero-section" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, var(--bg-color) 0%, var(--surface-color) 100%)', color: 'var(--text-dark)' }}>
      <div className="hero-content" style={{ zIndex: 30, textAlign: 'center', padding: '0 2rem', paddingTop: '2vh' }}>
        <div 
          style={{ opacity: 1, transform: 'translateY(0)' }}
        >
          <div className="trust-badge rounded-pill d-inline-block px-3 py-1 mb-4" style={{ backgroundColor: 'rgba(13, 110, 253, 0.15)', color: '#0d6efd', border: '1px solid rgba(13, 110, 253, 0.3)' }}>
            <span className="fw-medium">Making Legal Help Understandable</span>
          </div>
          
          <h1 className="hero-title" style={{ fontSize: 'clamp(3rem, 6vw, 5rem)', letterSpacing: '-0.02em', lineHeight: 1.1, marginBottom: '1.5rem', color: 'var(--text-dark)' }}>
            Your Legal Journey <br /> Starts With Understanding.
          </h1>
          
          <p className="hero-subtitle" style={{ fontSize: '1.25rem', maxWidth: '800px', margin: '0 auto 3rem auto', color: 'var(--text-body)' }}>
            An intelligent platform that helps citizens understand legal processes, organize their legal matters, connect with verified advocates, and navigate their legal journey with greater clarity.
          </p>
          
          <div className="hero-actions" style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button onClick={handleCTA} className="btn btn-primary fw-medium shadow-sm" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderRadius: '30px' }}>
              {isAuthenticated ? 'Go to Dashboard' : 'Explore Legal India'}
            </button>
            <a href="#how-it-works" className="btn btn-outline-secondary fw-medium shadow-sm" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderRadius: '30px', backgroundColor: 'var(--surface-color)', color: 'var(--text-dark)' }}>
              How It Works
            </a>
          </div>
        </div>
      </div>
      
      {/* Scroll indicator */}
      <motion.div 
        className="scroll-indicator"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        style={{ position: 'absolute', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', zIndex: 30 }}
      >
        <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.6 }}>Scroll to Explore</span>
        <div style={{ width: '1px', height: '40px', background: 'linear-gradient(to bottom, rgba(255,255,255,0.5), transparent)' }} />
      </motion.div>
    </section>
  );
}
