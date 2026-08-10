import React from 'react';

const ReviewCard = ({ review }) => {
  
  const renderStars = (rating) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <span key={i} style={{ color: i < rating ? '#ffc107' : '#e4e5e9', fontSize: '1.2rem' }}>★</span>
    ));
  };

  return (
    <div className="card shadow-sm border-0 mb-3">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <div>{renderStars(review.overallRating)}</div>
              <span className="fw-bold">{review.overallRating.toFixed(1)}</span>
            </div>
            <h5 className="mb-1">{review.title}</h5>
          </div>
          {review.isVerified && (
            <span className="badge bg-success bg-opacity-10 text-success border border-success d-flex align-items-center gap-1">
              <i className="bi bi-shield-check"></i> Verified Client
            </span>
          )}
        </div>
        
        <p className="text-muted small mb-3">
          By {review.citizenId?.fullName || 'Anonymous'} on {new Date(review.createdAt).toLocaleDateString()}
        </p>
        
        <p className="mb-3">{review.description}</p>
        
        <div className="bg-light p-2 rounded d-flex flex-wrap gap-3 small">
          <div><span className="text-muted">Communication:</span> {review.communicationRating}/5</div>
          <div><span className="text-muted">Professionalism:</span> {review.professionalismRating}/5</div>
          <div><span className="text-muted">Transparency:</span> {review.transparencyRating}/5</div>
          <div><span className="text-muted">Value:</span> {review.valueRating}/5</div>
        </div>
      </div>
    </div>
  );
};

export default ReviewCard;
