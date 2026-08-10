import React from 'react';
import { motion } from 'framer-motion';
import { Users, FileText, Calendar, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function CitizenFeatures() {
  const { isAuthenticated } = useAuth();
  const features = [
    { icon: <Users />, title: "Find Verified Lawyers", desc: "Browse a directory of advocates verified by admins, complete with ratings and practice areas." },
    { icon: <FileText />, title: "Manage Documents", desc: "Securely store and organize all documents related to your legal matters in one place." },
    { icon: <Calendar />, title: "Schedule Consultations", desc: "Book and manage appointments with lawyers directly through the platform." },
    { icon: <Lock />, title: "Privacy First", desc: "Your data is encrypted and secure. Only share what you want, when you want." }
  ];

  return (
    <section style={{ padding: '6rem 2rem', backgroundColor: 'var(--surface-color)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '4rem', alignItems: 'center' }}>
          
          <div style={{ opacity: 1, transform: 'translateX(0)' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--primary-color)', marginBottom: '1.5rem', fontFamily: 'var(--font-family-heading)' }}>
              Empowering Citizens
            </h2>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-body)', marginBottom: '2rem', lineHeight: 1.6 }}>
              A dedicated dashboard designed to give you complete control and visibility over your legal journey.
            </p>
            {!isAuthenticated && (
              <a href="/register?role=citizen" className="btn btn-primary" style={{ padding: '0.8rem 2rem', borderRadius: '30px' }}>
                Create Citizen Account
              </a>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                style={{
                  padding: '1.5rem',
                  backgroundColor: 'var(--bg-color)',
                  borderRadius: '16px',
                  border: '1px solid var(--border-light)',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ color: 'var(--accent-color)', marginBottom: '1rem' }}>
                  {feature.icon}
                </div>
                <h4 style={{ color: 'var(--text-dark)', marginBottom: '0.5rem', fontSize: '1.1rem' }}>{feature.title}</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5, margin: 0 }}>
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
