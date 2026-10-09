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
    <section className="hero-section" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: 'linear-gradient(135deg, var(--bg-color) 0%, var(--surface-color) 100%)', color: 'var(--text-dark)' }}>
      <div className="hero-content" style={{ zIndex: 30, textAlign: 'center', padding: '0 2rem', paddingTop: '2vh' }}>
        <div 
          style={{ opacity: 1, transform: 'translateY(0)' }}
        >
          <div className="trust-badge rounded-pill d-inline-block px-3 py-1 mb-3" style={{ backgroundColor: 'rgba(13, 110, 253, 0.15)', color: '#0d6efd', border: '1px solid rgba(13, 110, 253, 0.3)' }}>
            <span className="fw-medium" style={{ fontSize: '0.9rem' }}>Making Legal Help Understandable</span>
          </div>
          
          <h1 className="hero-title" style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', letterSpacing: '-0.02em', lineHeight: 1.1, marginBottom: '1rem', color: 'var(--text-dark)' }}>
            Your Legal Journey <br /> Starts With Understanding.
          </h1>
          
          <p className="hero-subtitle" style={{ fontSize: '1.1rem', maxWidth: '800px', margin: '0 auto 1.5rem auto', color: 'var(--text-body)' }}>
            An intelligent platform that helps citizens understand legal processes, organize their legal matters, connect with verified advocates, and navigate their legal journey with greater clarity.
          </p>
          
          <div className="hero-actions" style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button onClick={handleCTA} className="btn btn-primary fw-medium shadow-sm" style={{ padding: '0.8rem 2rem', fontSize: '1.05rem', borderRadius: '30px' }}>
              {isAuthenticated ? 'Go to Dashboard' : 'Explore Legal India'}
            </button>
            <a href="#how-it-works" className="btn btn-outline-secondary fw-medium shadow-sm" style={{ padding: '0.8rem 2rem', fontSize: '1.05rem', borderRadius: '30px', backgroundColor: 'var(--surface-color)', color: 'var(--text-dark)' }}>
              How It Works
            </a>
          </div>

          {/* Affiliations / Logos Section */}
          <div className="hero-affiliations" style={{ marginTop: '2.5rem', opacity: 0.9 }}>
            <p style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '1rem', color: 'var(--text-muted)', fontWeight: '600' }}>In Association With</p>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '2.5rem', flexWrap: 'wrap' }}>
              
              {/* DBIT Logo */}
              <div className="affiliation-logo" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ height: '225px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img 
                    src="/dbit-logo.png" 
                    alt="Don Bosco Institute of Technology Logo" 
                    style={{ maxHeight: '100%', maxWidth: '525px', objectFit: 'contain', transition: 'all 0.3s ease' }}
                    onMouseOver={(e) => { e.currentTarget.style.transform = 'scale(1.05)' }}
                    onMouseOut={(e) => { e.currentTarget.style.transform = 'scale(1)' }}
                    onError={(e) => {
                      // Fallback if user hasn't added the image yet
                      e.currentTarget.style.display = 'none';
                      const fallback = e.currentTarget.nextElementSibling;
                      if(fallback) fallback.style.display = 'flex';
                    }}
                  />
                  {/* Fallback element */}
                  <div style={{ display: 'none', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '0 1.5rem', border: '2px solid var(--border-color)', borderRadius: '8px', background: 'var(--surface-color)', color: 'var(--text-dark)', fontWeight: 'bold', fontSize: '1.4rem', letterSpacing: '2px' }}>
                    DBIT
                  </div>
                </div>
                <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-muted)' }}>Don Bosco Institute of Technology</span>
              </div>

              <div style={{ width: '1px', height: '150px', background: 'var(--border-color)', opacity: 0.5 }}></div>

              {/* VTU Logo */}
              <div className="affiliation-logo" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ height: '225px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img 
                    src="/vtu-logo-cropped.jpg" 
                    alt="VTU Logo" 
                    style={{ maxHeight: '100%', maxWidth: '375px', objectFit: 'contain', transition: 'all 0.3s ease', mixBlendMode: 'multiply' }}
                    onMouseOver={(e) => { e.currentTarget.style.transform = 'scale(1.05)' }}
                    onMouseOut={(e) => { e.currentTarget.style.transform = 'scale(1)' }}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const fallback = e.currentTarget.nextElementSibling;
                      if(fallback) fallback.style.display = 'flex';
                    }}
                  />
                  {/* Fallback element */}
                  <div style={{ display: 'none', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '0 1rem', border: '2px solid var(--border-color)', borderRadius: '8px', background: 'var(--surface-color)', color: 'var(--text-dark)', fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '2px' }}>
                    VTU
                  </div>
                </div>
                <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-muted)' }}>Visvesvaraya Technological University</span>
              </div>

            </div>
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
