import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, CheckCircle2, Lock } from 'lucide-react';

export default function TrustSection() {
  return (
    <section style={{ padding: '5rem 2rem', backgroundColor: 'var(--surface-color)', borderTop: '1px solid var(--border-light)' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap' }}
        >
          
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '250px' }}>
            <div style={{ padding: '1rem', backgroundColor: 'rgba(30,58,138,0.1)', borderRadius: '50%', color: 'var(--primary-color)', marginBottom: '1rem' }}>
              <ShieldCheck size={40} />
            </div>
            <h4 style={{ color: 'var(--text-dark)', marginBottom: '0.5rem' }}>Admin Verified</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>All advocates on Legal India undergo a strict verification process.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '250px' }}>
            <div style={{ padding: '1rem', backgroundColor: 'rgba(30,58,138,0.1)', borderRadius: '50%', color: 'var(--primary-color)', marginBottom: '1rem' }}>
              <Lock size={40} />
            </div>
            <h4 style={{ color: 'var(--text-dark)', marginBottom: '0.5rem' }}>Secure Data</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Your legal documents and chat histories are encrypted.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '250px' }}>
            <div style={{ padding: '1rem', backgroundColor: 'rgba(30,58,138,0.1)', borderRadius: '50%', color: 'var(--primary-color)', marginBottom: '1rem' }}>
              <CheckCircle2 size={40} />
            </div>
            <h4 style={{ color: 'var(--text-dark)', marginBottom: '0.5rem' }}>Transparent</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Clear communication channels and documented case histories.</p>
          </div>

        </motion.div>
      </div>
    </section>
  );
}
