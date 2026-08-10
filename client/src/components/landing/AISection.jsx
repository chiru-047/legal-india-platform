import React from 'react';
import { motion } from 'framer-motion';

export default function AISection() {
  return (
    <section style={{ padding: '8rem 2rem', backgroundColor: 'var(--primary-color)', color: 'var(--white)', overflow: 'hidden' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', fontFamily: 'var(--font-family-heading)' }}>Matter-Aware Intelligence</h2>
          <p style={{ fontSize: '1.2rem', opacity: 0.8, maxWidth: '600px', margin: '0 auto 4rem' }}>
            Our AI Legal Assistant doesn't just answer generic questions. It understands the context of your specific legal matter, documents, and court orders.
          </p>
        </motion.div>

        {/* AI Flow Visualization */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}>
          
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            style={{ padding: '1rem 2rem', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.2)' }}
          >
            Citizen Question
          </motion.div>

          <motion.div 
            initial={{ height: 0 }}
            whileInView={{ height: 50 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            style={{ width: '2px', backgroundColor: 'var(--accent-color)' }}
          />

          <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {['Matter Context', 'Documents', 'Court Orders'].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.5 + (i * 0.2) }}
                style={{ padding: '1rem', backgroundColor: 'var(--secondary-color)', borderRadius: '12px', boxShadow: '0 10px 20px rgba(0,0,0,0.2)' }}
              >
                {item}
              </motion.div>
            ))}
          </div>

          <motion.div 
            initial={{ height: 0 }}
            whileInView={{ height: 50 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 1.1 }}
            style={{ width: '2px', backgroundColor: 'var(--accent-color)' }}
          />

          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 1.4 }}
            style={{ padding: '1.5rem 3rem', backgroundColor: 'var(--accent-color)', borderRadius: '30px', color: 'var(--white)', fontWeight: 'bold', fontSize: '1.2rem', boxShadow: '0 0 30px rgba(180, 83, 9, 0.5)' }}
          >
            Simplified Legal Explanation
          </motion.div>

        </div>

        <motion.p 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 2 }}
          style={{ marginTop: '4rem', fontSize: '0.9rem', opacity: 0.6, fontStyle: 'italic' }}
        >
          * Legal India provides informational assistance and does not replace professional legal advice.
        </motion.p>
      </div>
    </section>
  );
}
