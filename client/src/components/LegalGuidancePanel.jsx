import React, { useState } from 'react';
import ReadinessCard from './ReadinessCard';
import EvidenceCard from './EvidenceCard';
import RoadmapCard from './RoadmapCard';
import HealthScoreCard from './HealthScoreCard';
import RecommendedLawyers from './RecommendedLawyers';

const LegalGuidancePanel = ({ matterId }) => {
  const [activeTab, setActiveTab] = useState('assessment'); // 'assessment' | 'lawyers'

  return (
    <div className="legal-guidance-panel mt-5 border-top pt-4">
      <h3 className="mb-4 d-flex align-items-center gap-2">
        <span className="text-primary">💡</span> Smart Legal Guidance
      </h3>

      {/* Tabs */}
      <ul className="nav nav-pills mb-4 gap-2">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'assessment' ? 'active bg-primary fw-bold' : 'bg-dark text-light border'}`} 
            onClick={() => setActiveTab('assessment')}
          >
            Matter Assessment
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'lawyers' ? 'active bg-primary fw-bold' : 'bg-dark text-light border'}`} 
            onClick={() => setActiveTab('lawyers')}
          >
            Recommended Lawyers
          </button>
        </li>
      </ul>

      {/* Content */}
      {activeTab === 'assessment' && (
        <div className="row g-4">
          <div className="col-12 col-md-6">
            <HealthScoreCard matterId={matterId} />
          </div>
          <div className="col-12 col-md-6">
            <ReadinessCard matterId={matterId} />
          </div>
          <div className="col-12 col-md-6">
            <EvidenceCard matterId={matterId} />
          </div>
          <div className="col-12 col-md-6">
            <RoadmapCard matterId={matterId} />
          </div>
        </div>
      )}

      {activeTab === 'lawyers' && (
        <div>
          <p className="text-muted mb-4">
            Based on your matter's details (type, city), here are advocates on Legal India that might be a good fit. 
            Remember, this is an AI suggestion, not an endorsement.
          </p>
          <RecommendedLawyers matterId={matterId} />
        </div>
      )}

    </div>
  );
};

export default LegalGuidancePanel;
