import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function FinalCTA() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const handleDashboard = () => {
    if (user?.role === 'admin') navigate('/admin');
    else if (user?.role === 'lawyer') navigate('/lawyer');
    else navigate('/citizen');
  };

  return (
    <section style={{ padding: '8rem 2rem', background: 'linear-gradient(135deg, var(--bg-color) 0%, var(--surface-color) 100%)', color: 'var(--text-dark)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
      {/* Background ambient light */}
      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(180, 83, 9, 0.05) 0%, transparent 70%)', zIndex: 0 }} />

      <div
        style={{ position: 'relative', zIndex: 1, maxWidth: '800px', margin: '0 auto', opacity: 1, transform: 'translateY(0)' }}
      >
        <h2 style={{ fontSize: '3rem', marginBottom: '1.5rem', fontFamily: 'var(--font-family-heading)' }}>
          {isAuthenticated ? "Welcome Back to Legal India" : "Ready to gain clarity?"}
        </h2>
        <p style={{ fontSize: '1.2rem', opacity: 0.8, marginBottom: '3rem' }}>
          {isAuthenticated ? "Continue managing your legal journey from your dashboard." : "Join Legal India today as a citizen seeking help or a lawyer offering expertise."}
        </p>
        
        <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {isAuthenticated ? (
            <button onClick={handleDashboard} className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderRadius: '30px', fontWeight: 'bold' }}>
              Go to Dashboard
            </button>
          ) : (
            <>
              <a href="/register?role=citizen" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderRadius: '30px', fontWeight: 'bold' }}>
                Get Started as Citizen
              </a>
              <a href="/register?role=lawyer" className="btn btn-outline-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderRadius: '30px', fontWeight: 'bold' }}>
                Join as Advocate
              </a>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
