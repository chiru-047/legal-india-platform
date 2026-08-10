import React from 'react';
import { motion } from 'framer-motion';

export default function WhyLegalIndia() {
  return (
    <section className="why-section" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '5rem 2rem', backgroundColor: 'var(--surface-color)', position: 'relative' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 style={{ fontSize: '2.5rem', color: 'var(--text-dark)', marginBottom: '2rem', textAlign: 'center', fontFamily: 'var(--font-family-heading)' }}>
            Why Legal India?
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.3 }}
          style={{ fontSize: '1.2rem', lineHeight: '1.8', color: 'var(--text-body)', textAlign: 'justify' }}
        >
          <p style={{ marginBottom: '1.5rem' }}>
            Many citizens struggle to understand legal procedures, interpret court documents, communicate effectively with advocates, and determine the right course of action when facing a legal issue.
          </p>
          <p style={{ marginBottom: '1.5rem' }}>
            Although digital court services have improved accessibility, legal processes can still be difficult to understand for people without legal knowledge.
          </p>
          <p style={{ marginBottom: '1.5rem', fontWeight: '600', color: 'var(--primary-color)' }}>
            Legal India was created to bridge this gap.
          </p>
          <p style={{ marginBottom: '1.5rem' }}>
            The platform combines modern web technology and Artificial Intelligence to simplify legal information, help citizens connect with verified advocates, organize legal matters, and better understand court proceedings.
          </p>
          <div style={{ padding: '2rem', backgroundColor: 'rgba(30, 58, 138, 0.05)', borderLeft: '4px solid var(--accent-color)', borderRadius: '0 8px 8px 0', marginTop: '2rem' }}>
            <p style={{ margin: 0, fontStyle: 'italic', fontWeight: '500', color: 'var(--text-dark)' }}>
              "Legal India does not replace lawyers or the judiciary. It empowers citizens to navigate their legal journey with greater clarity and confidence."
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
