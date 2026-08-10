import React, { useState } from 'react';
import api from '../services/api';
import Card from './Card';
import Button from './Button';
import Loader from './Loader';
import { useNotification } from '../context/NotificationContext';

const ReadinessCard = ({ matterId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const { notifyError } = useNotification();

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/legal-guidance/${matterId}/readiness`, {}, { timeout: 60000 });
      setData(res.data);
    } catch (err) {
      notifyError('Failed to generate Readiness Assessment');
    } finally {
      setLoading(false);
    }
  };

  if (!data && !loading) {
    return (
      <Card className="h-100 text-center py-5">
        <h5 className="text-muted mb-3">Legal Readiness Assessment</h5>
        <p className="text-muted small">Analyze how prepared your matter is to proceed legally.</p>
        <Button onClick={handleGenerate} variant="outline-primary">Generate Assessment</Button>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="h-100 text-center py-5">
        <Loader />
        <p className="mt-3 text-muted">AI is analyzing readiness...</p>
      </Card>
    );
  }

  return (
    <Card title="Legal Readiness Assessment" className="h-100 border-primary">
      <div className="mb-3">
        <span className="d-block text-muted small">Current Stage</span>
        <strong className="fs-5">{data.currentStage}</strong>
      </div>
      <div className="mb-3">
        <span className="d-block text-muted small">General Readiness</span>
        <span className={`badge ${data.generalReadiness.toLowerCase() === 'high' ? 'bg-success' : data.generalReadiness.toLowerCase() === 'medium' ? 'bg-warning text-dark' : 'bg-danger'}`}>
          {data.generalReadiness}
        </span>
      </div>
      
      {data.missingInformation && data.missingInformation.length > 0 && (
        <div className="mb-3">
          <span className="d-block text-muted small mb-1">Missing Information</span>
          <ul className="list-unstyled mb-0">
            {data.missingInformation.map((item, idx) => <li key={idx} className="text-danger small">❌ {item}</li>)}
          </ul>
        </div>
      )}

      {data.recommendedNextSteps && data.recommendedNextSteps.length > 0 && (
        <div className="mb-3">
          <span className="d-block text-muted small mb-1">Recommended Next Steps</span>
          <ul className="list-unstyled mb-0">
            {data.recommendedNextSteps.map((item, idx) => <li key={idx} className="text-success small">✅ {item}</li>)}
          </ul>
        </div>
      )}

      <div className="mt-4 pt-3 border-top text-muted small fst-italic">
        ⚠️ {data.confidenceNote}
      </div>
    </Card>
  );
};

export default ReadinessCard;
