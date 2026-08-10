import React from 'react';
import { motion } from 'framer-motion';

const problems = [
  "I don't know whether I have a case.",
  "How do I find a trustworthy lawyer?",
  "What does this court order actually mean?",
  "What happens at my next hearing?",
  "How do I keep track of my documents?"
];

export default function ProblemSection() {
  return (
    <section className="problem-section" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '5rem 2rem', backgroundColor: 'var(--bg-color)' }}>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        style={{ textAlign: 'center', marginBottom: '4rem' }}
      >
        <h2 style={{ fontSize: '2.5rem', color: 'var(--primary-color)', marginBottom: '1rem' }}>
          Legal Help Shouldn't Be Difficult to Understand.
        </h2>
      </motion.div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', justifyContent: 'center', maxWidth: '1000px' }}>
        {problems.map((problem, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            whileHover={{ y: -5, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
            style={{
              padding: '1.5rem 2rem',
              backgroundColor: 'var(--surface-color)',
              borderRadius: '16px',
              boxShadow: 'var(--shadow-md)',
              border: '1px solid var(--border-light)',
              fontSize: '1.1rem',
              fontWeight: '500',
              color: 'var(--text-dark)'
            }}
          >
            "{problem}"
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay: 0.8 }}
        style={{ marginTop: '5rem', textAlign: 'center' }}
      >
        <p style={{ fontSize: '1.5rem', color: 'var(--accent-color)', fontWeight: '600' }}>
          Legal India was built to bridge this gap.
        </p>
      </motion.div>
    </section>
  );
}
