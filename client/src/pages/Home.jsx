import React, { useEffect } from 'react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

// Landing Page Components
import Hero from '../components/landing/Hero';
import ProblemSection from '../components/landing/ProblemSection';
import WhyLegalIndia from '../components/landing/WhyLegalIndia';
import LegalJourney from '../components/landing/LegalJourney';
import AISection from '../components/landing/AISection';
import CitizenFeatures from '../components/landing/CitizenFeatures';
import LawyerSection from '../components/landing/LawyerSection';
import TrustSection from '../components/landing/TrustSection';
import MissionSection from '../components/landing/MissionSection';
import FinalCTA from '../components/landing/FinalCTA';

import './Home.css';

const Home = () => {
  useDocumentTitle('Legal India - Your AI Legal Assistant');

  // Smooth scroll for anchor links
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash) {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };
    
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <div className="home-container" style={{ background: 'transparent' }}>
      <Hero />
      <div id="how-it-works">
        <ProblemSection />
        <WhyLegalIndia />
        <LegalJourney />
        <AISection />
        <CitizenFeatures />
        <LawyerSection />
        <TrustSection />
        <MissionSection />
        <FinalCTA />
      </div>
    </div>
  );
};

export default Home;
