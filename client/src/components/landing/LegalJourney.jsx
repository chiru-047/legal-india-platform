import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FileText, BrainCircuit, Search, Calendar, Folder, Clock, Scale, CheckCircle } from 'lucide-react';

const steps = [
  { id: 1, title: 'Face a Legal Problem', icon: <FileText size={24} />, desc: 'You have a legal issue but are unsure where to start.' },
  { id: 2, title: 'Create Legal Matter', icon: <Folder size={24} />, desc: 'Organize your documents and case details securely.' },
  { id: 3, title: 'Understand with AI', icon: <BrainCircuit size={24} />, desc: 'Our AI analyzes your context and explains the legal concepts.' },
  { id: 4, title: 'Find Verified Lawyer', icon: <Search size={24} />, desc: 'Connect with specialized, verified advocates.' },
  { id: 5, title: 'Book Consultation', icon: <Calendar size={24} />, desc: 'Schedule a meeting securely through the platform.' },
  { id: 6, title: 'Track Hearings', icon: <Clock size={24} />, desc: 'Stay updated on court dates and progress.' },
  { id: 7, title: 'Understand Court Orders', icon: <Scale size={24} />, desc: 'AI translates complex court orders into simple language.' },
  { id: 8, title: 'Complete Legal Journey', icon: <CheckCircle size={24} />, desc: 'Reach a resolution with clarity and confidence.' },
];

export default function LegalJourney() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section ref={containerRef} style={{ padding: '8rem 2rem', backgroundColor: 'var(--bg-color)', position: 'relative' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h2 style={{ fontSize: '2.5rem', color: 'var(--primary-color)' }}>The Legal India Journey</h2>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>From confusion to clarity.</p>
      </div>

      <div style={{ position: 'relative', maxWidth: '800px', margin: '0 auto' }}>
        {/* The Animated Line */}
        <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', top: 0, bottom: 0, width: '4px', backgroundColor: 'var(--border-light)', borderRadius: '2px' }}>
          <motion.div 
            style={{ 
              width: '100%', 
              height: lineHeight, 
              backgroundColor: 'var(--accent-color)', 
              borderRadius: '2px',
              boxShadow: '0 0 10px var(--accent-color)'
            }} 
          />
        </div>

        {/* The Steps */}
        {steps.map((step, index) => {
          const isEven = index % 2 === 0;
          return (
            <motion.div 
              key={step.id}
              initial={{ opacity: 0, x: isEven ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              style={{ 
                display: 'flex', 
                justifyContent: isEven ? 'flex-start' : 'flex-end',
                alignItems: 'center',
                marginBottom: '4rem',
                position: 'relative',
                width: '100%'
              }}
            >
              <div style={{ 
                width: 'calc(50% - 3rem)', 
                textAlign: isEven ? 'right' : 'left',
                backgroundColor: 'var(--surface-color)',
                padding: '1.5rem',
                borderRadius: '16px',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid var(--border-light)'
              }}>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-dark)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: isEven ? 'flex-end' : 'flex-start', gap: '0.5rem' }}>
                  {isEven ? <>{step.title} {step.icon}</> : <>{step.icon} {step.title}</>}
                </h3>
                <p style={{ color: 'var(--text-body)', margin: 0 }}>{step.desc}</p>
              </div>

              {/* Center Dot */}
              <motion.div 
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.4, delay: 0.2 }}
                style={{
                  position: 'absolute',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '24px',
                  height: '24px',
                  backgroundColor: 'var(--surface-color)',
                  border: '4px solid var(--primary-color)',
                  borderRadius: '50%',
                  zIndex: 2
                }}
              />
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
