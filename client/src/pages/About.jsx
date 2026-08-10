import React from 'react';
import PageHeader from '../components/PageHeader';
import { Shield, BookOpen, Target, HeartHandshake } from 'lucide-react';
import './About.css';

const About = () => {
  return (
    <div className="about-wrapper">
      <PageHeader 
        title="About Legal India" 
        subtitle="Empowering citizens with accessible, transparent, and intelligent legal assistance." 
      />

      <div className="about-content">
        <section className="about-story card-hover">
          <h2 className="section-title">Our Story</h2>
          <div className="story-text">
            <p>
              Navigating the Indian legal system can often feel overwhelming, complex, and intimidating for the average citizen. 
              Between complex legal terminology, finding the right advocate, and managing court dates, the path to justice can be fraught with uncertainty.
            </p>
            <p>
              <strong>Legal India</strong> was founded on a simple principle: <em>Legal assistance should be understandable, accessible, and transparent for everyone.</em>
            </p>
            <p>
              We are not a law firm, nor do we replace the critical role of advocates and the judiciary. Instead, we act as a bridge. 
              By leveraging modern web technology and Artificial Intelligence, we help citizens organize their legal matters, understand court orders in plain language, 
              and connect with verified legal professionals who can champion their cause.
            </p>
          </div>
        </section>

        <section className="about-stats-grid">
          <div className="stat-card card-hover">
            <h3 className="stat-number">10k+</h3>
            <p className="stat-label">Citizens Assisted</p>
          </div>
          <div className="stat-card card-hover">
            <h3 className="stat-number">500+</h3>
            <p className="stat-label">Verified Lawyers</p>
          </div>
          <div className="stat-card card-hover">
            <h3 className="stat-number">24/7</h3>
            <p className="stat-label">AI Legal Guidance</p>
          </div>
          <div className="stat-card card-hover">
            <h3 className="stat-number">100%</h3>
            <p className="stat-label">Secure & Confidential</p>
          </div>
        </section>

        <section className="about-pillars">
          <h2 className="section-title text-center">Our Pillars</h2>
          <div className="pillars-grid">
            <div className="pillar-item">
              <div className="pillar-icon">
                <BookOpen size={32} />
              </div>
              <h4>Education</h4>
              <p>Simplifying complex legal jargon so citizens can make informed, confident decisions about their rights.</p>
            </div>
            <div className="pillar-item">
              <div className="pillar-icon">
                <Target size={32} />
              </div>
              <h4>Connection</h4>
              <p>Providing a trustworthy directory to help you find the right, verified advocate for your specific needs.</p>
            </div>
            <div className="pillar-item">
              <div className="pillar-icon">
                <Shield size={32} />
              </div>
              <h4>Security</h4>
              <p>Ensuring your legal documents and case details remain entirely private and encrypted at all times.</p>
            </div>
            <div className="pillar-item">
              <div className="pillar-icon">
                <HeartHandshake size={32} />
              </div>
              <h4>Support</h4>
              <p>Offering continuous intelligent guidance throughout the lifecycle of your legal journey.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
