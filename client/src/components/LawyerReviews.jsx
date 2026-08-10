import React, { useState, useEffect } from 'react';
import api from '../services/api';
import ReviewCard from './ReviewCard';
import Loader from './Loader';

const LawyerReviews = ({ lawyerId }) => {
  const [reviewsData, setReviewsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/reviews/lawyer/${lawyerId}`)
      .then(res => setReviewsData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [lawyerId]);

  if (loading) return <Loader />;
  if (!reviewsData || reviewsData.totalReviews === 0) {
    return <p className="text-muted">No reviews yet for this advocate.</p>;
  }

  const { reviews, averageRatings, totalReviews } = reviewsData;

  const renderStars = (rating) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <span key={i} style={{ color: i < rating ? '#ffc107' : '#e4e5e9', fontSize: '1.2rem' }}>★</span>
    ));
  };

  const renderBreakdownBar = (label, rating) => (
    <div className="d-flex align-items-center mb-2">
      <div style={{ width: '120px' }} className="small text-muted">{label}</div>
      <div className="progress flex-grow-1 mx-3" style={{ height: '8px' }}>
        <div className="progress-bar bg-warning" style={{ width: `${(rating / 5) * 100}%` }}></div>
      </div>
      <div className="small fw-bold" style={{ width: '30px', textAlign: 'right' }}>{rating}</div>
    </div>
  );

  return (
    <div className="mt-4">
      <h4 className="mb-4">Client Reviews ({totalReviews})</h4>
      
      <div className="row mb-5 g-4">
        <div className="col-md-4 text-center d-flex flex-column justify-content-center border-end">
          <h1 className="display-4 fw-bold mb-0">{averageRatings.overall}</h1>
          <div className="mb-2">{renderStars(Math.round(averageRatings.overall))}</div>
          <p className="text-muted small">Based on {totalReviews} reviews</p>
        </div>
        
        <div className="col-md-8">
          <div className="px-md-4">
            {renderBreakdownBar('Communication', averageRatings.communication)}
            {renderBreakdownBar('Professionalism', averageRatings.professionalism)}
            {renderBreakdownBar('Transparency', averageRatings.transparency)}
            {renderBreakdownBar('Value for Money', averageRatings.value)}
          </div>
        </div>
      </div>

      <div className="reviews-list">
        {reviews.map(review => (
          <ReviewCard key={review._id} review={review} />
        ))}
      </div>
    </div>
  );
};

export default LawyerReviews;
