import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Clock, Users, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LawyerSection() {
  const { isAuthenticated } = useAuth();
  const features = [
    { icon: <Briefcase />, title: "Manage Cases", desc: "Keep track of clients, documents, and hearing dates efficiently." },
    { icon: <Users />, title: "Client Acquisition", desc: "Connect with citizens actively seeking legal representation." },
    { icon: <Clock />, title: "Time Optimization", desc: "Automate appointment scheduling and document organization." },
    { icon: <Star />, title: "Build Reputation", desc: "Gain visibility through reviews and verified badges." }
  ];

  return (
    <section style={{ padding: '6rem 2rem', backgroundColor: 'var(--bg-color)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '4rem', alignItems: 'center' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem', order: -1 }}>
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                style={{
                  padding: '1.5rem',
                  backgroundColor: 'var(--surface-color)',
                  borderRadius: '16px',
                  border: '1px solid var(--border-light)',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ color: 'var(--primary-color)', marginBottom: '1rem' }}>
                  {feature.icon}
                </div>
                <h4 style={{ color: 'var(--text-dark)', marginBottom: '0.5rem', fontSize: '1.1rem' }}>{feature.title}</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5, margin: 0 }}>
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>

          <div style={{ opacity: 1, transform: 'translateX(0)' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--primary-color)', marginBottom: '1.5rem', fontFamily: 'var(--font-family-heading)' }}>
              Streamlining Legal Practice
            </h2>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-body)', marginBottom: '2rem', lineHeight: 1.6 }}>
              A powerful workspace for lawyers to manage matters, communicate with clients, and grow their practice digitally.
            </p>
            {!isAuthenticated && (
              <a href="/register?role=lawyer" className="btn btn-outline-primary" style={{ padding: '0.8rem 2rem', borderRadius: '30px' }}>
                Join as a Lawyer
              </a>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
