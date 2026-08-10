import React, { useState } from 'react';
import api from '../services/api';
import Button from './Button';
import { useNotification } from '../context/NotificationContext';

const CitizenReviewModal = ({ lawyerId, appointmentId, legalMatterId, onClose, onSuccess }) => {
  const { notifySuccess, notifyError } = useNotification();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    overallRating: 5,
    communicationRating: 5,
    professionalismRating: 5,
    transparencyRating: 5,
    valueRating: 5,
    title: '',
    description: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name.includes('Rating') ? Number(value) : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/reviews', {
        lawyerId,
        appointmentId,
        legalMatterId,
        ...formData
      });
      notifySuccess('Review submitted successfully!');
      onSuccess();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSaving(false);
    }
  };

  const renderStarInput = (label, name) => (
    <div className="mb-3 d-flex justify-content-between align-items-center">
      <label className="form-label small fw-bold mb-0">{label}</label>
      <select name={name} className="form-select form-select-sm w-auto" value={formData[name]} onChange={handleChange}>
        {[5, 4, 3, 2, 1].map(num => (
          <option key={num} value={num}>{num} Stars</option>
        ))}
      </select>
    </div>
  );

  return (
    <>
      <div className="modal-backdrop fade show"></div>
      <div className="modal fade show d-block" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Write a Review</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="bg-light p-3 rounded mb-3">
                  {renderStarInput('Overall Rating', 'overallRating')}
                  {renderStarInput('Communication', 'communicationRating')}
                  {renderStarInput('Professionalism', 'professionalismRating')}
                  {renderStarInput('Transparency', 'transparencyRating')}
                  {renderStarInput('Value for Money', 'valueRating')}
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold">Review Title</label>
                  <input type="text" name="title" className="form-control" value={formData.title} onChange={handleChange} required placeholder="Summarize your experience" />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold">Detailed Review</label>
                  <textarea name="description" className="form-control" rows="4" value={formData.description} onChange={handleChange} required placeholder="Describe what went well and what could be improved..."></textarea>
                </div>

                <div className="d-grid">
                  <Button type="submit" disabled={saving}>
                    {saving ? 'Submitting...' : 'Submit Review'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CitizenReviewModal;
