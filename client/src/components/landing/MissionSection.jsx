import React from 'react';
import { motion } from 'framer-motion';

export default function MissionSection() {
  return (
    <section style={{ padding: '8rem 2rem', backgroundColor: 'var(--bg-color)', textAlign: 'center' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <div style={{ color: 'var(--accent-color)', marginBottom: '1rem', fontWeight: 'bold', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Our Mission
          </div>
          <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', color: 'var(--text-dark)', lineHeight: 1.2, fontFamily: 'var(--font-family-heading)' }}>
            To make the Indian legal system accessible, understandable, and transparent for every citizen.
          </h2>
        </motion.div>
      </div>
    </section>
  );
}
