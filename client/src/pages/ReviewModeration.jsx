import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import Badge from '../components/Badge';
import { useNotification } from '../context/NotificationContext';

const ReviewModeration = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notifySuccess, notifyError } = useNotification();

  const fetchReviews = () => {
    setLoading(true);
    api.get('/admin/reviews')
      .then(res => setReviews(res.data))
      .catch(() => notifyError('Failed to fetch reviews'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const toggleVisibility = async (id, currentHiddenStatus) => {
    try {
      await api.put(`/admin/reviews/${id}/moderate`, { isHidden: !currentHiddenStatus });
      notifySuccess(currentHiddenStatus ? 'Review restored' : 'Review hidden');
      fetchReviews();
    } catch (err) {
      notifyError('Failed to moderate review');
    }
  };

  const deleteReview = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this spam review?')) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      notifySuccess('Review deleted permanently');
      fetchReviews();
    } catch (err) {
      notifyError('Failed to delete review');
    }
  };

  return (
    <div>
      <PageHeader title="Review Moderation" subtitle="Monitor platform reviews and remove spam." />

      {loading ? <Loader /> : (
        <div className="card shadow-sm border-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Rating</th>
                  <th>Citizen</th>
                  <th>Lawyer</th>
                  <th>Content</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.length === 0 ? (
                  <tr><td colSpan="6" className="text-center py-4">No reviews found.</td></tr>
                ) : reviews.map(review => (
                  <tr key={review._id} className={review.isHidden ? 'table-secondary text-muted' : ''}>
                    <td><span className="fw-bold">{review.overallRating}/5</span></td>
                    <td>{review.citizenId?.fullName}</td>
                    <td>{review.lawyerId?.fullName}</td>
                    <td style={{ maxWidth: '300px' }}>
                      <div className="text-truncate fw-bold">{review.title}</div>
                      <div className="text-truncate small">{review.description}</div>
                    </td>
                    <td>
                      {review.isHidden ? <Badge variant="secondary">Hidden</Badge> : <Badge variant="success">Visible</Badge>}
                    </td>
                    <td className="text-end">
                      <button 
                        className={`btn btn-sm me-2 ${review.isHidden ? 'btn-outline-success' : 'btn-outline-warning'}`}
                        onClick={() => toggleVisibility(review._id, review.isHidden)}
                      >
                        {review.isHidden ? 'Restore' : 'Hide'}
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => deleteReview(review._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewModeration;
