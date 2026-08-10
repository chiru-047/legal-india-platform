import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Card from './Card';
import Button from './Button';
import Loader from './Loader';
import { useNotification } from '../context/NotificationContext';

const HealthScoreCard = ({ matterId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const { notifyError } = useNotification();

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/legal-guidance/${matterId}/health-score`, {}, { timeout: 60000 });
      setData(res.data);
    } catch (err) {
      notifyError('Failed to generate Health Score');
    } finally {
      setLoading(false);
    }
  };

  if (!data && !loading) {
    return (
      <Card className="h-100 text-center py-5">
        <h5 className="text-muted mb-3">Matter Completeness Score</h5>
        <p className="text-muted small">Evaluate how thoroughly documented your legal matter is.</p>
        <Button onClick={handleGenerate} variant="outline-primary">Calculate Score</Button>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="h-100 text-center py-5">
        <Loader />
        <p className="mt-3 text-muted">AI is calculating Completeness Score...</p>
      </Card>
    );
  }

  // Determine color based on score
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-success';
    if (score >= 50) return 'text-warning';
    return 'text-danger';
  };

  return (
    <Card title="Legal Matter Completeness Score" className="h-100 border-secondary">
      <div className="text-center mb-4 border-bottom pb-3">
        <h1 className={`display-3 fw-bold mb-0 ${getScoreColor(data.score)}`}>
          {data.score}
        </h1>
        <span className="text-muted small text-uppercase">Out of 100</span>
        <h5 className={`mt-2 ${getScoreColor(data.score)}`}>{data.rating}</h5>
      </div>
      
      <p className="small mb-4 text-muted">{data.explanation}</p>

      <div className="row g-2 mb-4">
        {Object.entries(data.categories || {}).map(([key, val]) => (
          <div key={key} className="col-6">
            <div className="bg-light p-2 rounded text-center h-100 d-flex flex-column justify-content-center">
              <span className="d-block small text-muted text-capitalize mb-1">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
              <strong className={val.toLowerCase() === 'good' ? 'text-success' : 'text-danger'}>{val}</strong>
            </div>
          </div>
        ))}
      </div>

      {data.suggestedActions && data.suggestedActions.length > 0 && (
        <div>
          <strong className="d-block mb-2">Suggested Actions:</strong>
          <ul className="list-unstyled mb-0">
            {data.suggestedActions.map((action, idx) => (
              <li key={idx} className="mb-2">
                <Link to={action.link} className="btn btn-sm btn-outline-primary d-block text-start text-truncate">
                  👉 {action.action}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
};

export default HealthScoreCard;
