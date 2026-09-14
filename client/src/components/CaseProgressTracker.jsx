import React from 'react';
import Card from './Card';
import Badge from './Badge';

const CaseProgressTracker = ({ caseData }) => {
  if (!caseData) return null;

  const stages = [
    { label: 'Draft', pct: 10 },
    { label: 'Filed', pct: 30 },
    { label: 'Under Review', pct: 50 },
    { label: 'Hearing Scheduled', pct: 70 },
    { label: 'Order Issued', pct: 90 },
    { label: 'Closed', pct: 100 }
  ];

  const currentPct = caseData.progressPercentage || 10;
  
  return (
    <Card className="mb-4 bg-light border-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="mb-0">Case Progress</h5>
        <Badge variant={caseData.healthStatus === 'CRITICAL' ? 'danger' : caseData.healthStatus === 'ON_TRACK' ? 'success' : 'warning'}>
          Health: {caseData.healthStatus?.replace('_', ' ') || 'ON TRACK'}
        </Badge>
      </div>
      
      <div className="position-relative mt-2 mb-4 px-3">
        {/* Background line */}
        <div className="position-absolute" style={{ top: '15px', left: '10%', right: '10%', height: '4px', backgroundColor: '#e9ecef', zIndex: 1 }}></div>
        
        {/* Active line */}
        <div className="position-absolute" style={{ top: '15px', left: '10%', width: `${Math.max(0, currentPct - 10)}%`, height: '4px', backgroundColor: 'var(--primary-color)', zIndex: 1, transition: 'width 0.5s ease' }}></div>
        
        <div className="d-flex justify-content-between position-relative" style={{ zIndex: 2 }}>
          {stages.map((stage, idx) => {
            const isCompleted = currentPct >= stage.pct;
            const isCurrent = currentPct === stage.pct;
            
            return (
              <div key={idx} className="d-flex flex-column align-items-center" style={{ width: '16.66%' }}>
                <div 
                  className={`rounded-circle d-flex align-items-center justify-content-center fw-bold mb-2 ${isCompleted ? 'text-white' : 'text-muted bg-white border'}`}
                  style={{ 
                    width: '32px', 
                    height: '32px', 
                    backgroundColor: isCompleted ? 'var(--primary-color)' : 'white',
                    border: isCompleted ? '2px solid var(--primary-color)' : '2px solid #dee2e6',
                    boxShadow: isCurrent ? '0 0 0 4px rgba(37, 99, 235, 0.2)' : 'none',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {isCompleted ? <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>✓</span> : (idx + 1)}
                </div>
                <span className={`text-center small ${isCompleted ? 'text-primary fw-bold' : 'text-muted'}`} style={{ fontSize: '0.75rem', lineHeight: '1.2' }}>
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};

export default CaseProgressTracker;
