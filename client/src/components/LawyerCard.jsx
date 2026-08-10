import React from 'react';
import Badge from './Badge';

const LawyerCard = ({ lawyer, onClick }) => {
  return (
    <div 
      className="card h-100 shadow-sm border-0 hover-lift cursor-pointer" 
      onClick={onClick}
      style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
    >
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <h5 className="card-title mb-0 d-flex align-items-center gap-2">
            {lawyer.fullName}
            {lawyer.lawyerProfile?.verificationStatus === 'Approved' && (
               <i className="bi bi-patch-check-fill text-primary" title="Verified Advocate" style={{fontSize: '1.2rem'}}></i>
            )}
          </h5>
          <Badge variant="primary">{lawyer.lawyerProfile?.experienceYears || lawyer.yearsOfExperience} Yrs Exp</Badge>
        </div>
        
        <p className="text-muted small mb-3">
          <i className="bi bi-geo-alt-fill me-1"></i> {lawyer.lawyerProfile?.city || lawyer.city}, {lawyer.lawyerProfile?.state || lawyer.state}
        </p>

        <div className="mb-3">
          <div className="d-flex flex-wrap gap-1">
            {(lawyer.lawyerProfile?.practiceAreas || lawyer.practiceAreas || []).slice(0, 3).map((area, idx) => (
              <Badge key={idx} variant="light" className="text-dark border">{area}</Badge>
            ))}
            {(lawyer.lawyerProfile?.practiceAreas || lawyer.practiceAreas || []).length > 3 && (
              <Badge variant="light" className="text-dark border">
                +{(lawyer.lawyerProfile?.practiceAreas || lawyer.practiceAreas).length - 3} more
              </Badge>
            )}
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mt-auto pt-3 border-top">
           <div>
             <span className="fw-bold d-block">₹{lawyer.lawyerProfile?.consultationFee || lawyer.consultationFee || 'TBD'} <span className="text-muted small fw-normal">/ session</span></span>
             <span className="small text-muted">{lawyer.lawyerProfile?.languages?.join(', ') || lawyer.languages?.join(', ')}</span>
           </div>
           <button className="btn btn-sm btn-outline-primary rounded-pill px-3">
             View Profile
           </button>
        </div>
      </div>
    </div>
  );
};

export default LawyerCard;
