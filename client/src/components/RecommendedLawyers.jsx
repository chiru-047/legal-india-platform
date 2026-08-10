import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Card from './Card';
import Button from './Button';
import Loader from './Loader';
import Badge from './Badge';
import { useNotification } from '../context/NotificationContext';

const RecommendedLawyers = ({ matterId }) => {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notifyError } = useNotification();

  useEffect(() => {
    const fetchLawyers = async () => {
      try {
        const res = await api.get(`/legal-guidance/${matterId}/recommended-lawyers`);
        setLawyers(res.data || []);
      } catch (error) {
        notifyError('Failed to fetch recommended lawyers');
      } finally {
        setLoading(false);
      }
    };
    fetchLawyers();
  }, [matterId, notifyError]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Loader />
        <p className="mt-3 text-muted">Finding the best matches...</p>
      </div>
    );
  }

  if (lawyers.length === 0) {
    return (
      <div className="text-center py-5">
        <p className="text-muted mb-3">No matching lawyers found for this matter type.</p>
        <Link to="/lawyers">
          <Button variant="outline">Browse All Lawyers</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="row g-4">
        {lawyers.map(lawyer => (
          <div key={lawyer._id} className="col-12 col-md-6">
            <Card className="h-100 border-success shadow-sm">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h5 className="mb-0 text-dark">
                    {lawyer.fullName}
                    {lawyer.lawyerProfile?.isVerified && (
                      <span className="ms-2 text-primary" title="Verified Advocate">✓</span>
                    )}
                  </h5>
                  <span className="text-muted small">{lawyer.lawyerProfile?.city}</span>
                </div>
                <Badge variant="success">Match Score: {lawyer.recommendationScore}</Badge>
              </div>
              
              <div className="mb-3">
                <span className="d-block text-muted small mb-1">Practice Areas:</span>
                <div className="d-flex flex-wrap gap-1">
                  {lawyer.lawyerProfile?.practiceAreas?.map((area, idx) => (
                    <Badge key={idx} variant="light">{area}</Badge>
                  ))}
                </div>
              </div>

              <div className="row mb-4">
                <div className="col-6">
                  <span className="d-block text-muted small">Experience</span>
                  <strong>{lawyer.lawyerProfile?.experienceYears || 0} Years</strong>
                </div>
                <div className="col-6">
                  <span className="d-block text-muted small">Consultation Fee</span>
                  <strong>₹{lawyer.lawyerProfile?.consultationFee || 'N/A'}</strong>
                </div>
              </div>

              <Link to={`/lawyers/${lawyer._id}`}>
                <Button fullWidth variant="outline-primary">View Profile & Connect</Button>
              </Link>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecommendedLawyers;
