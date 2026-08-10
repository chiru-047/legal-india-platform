import React, { useState } from 'react';
import api from '../services/api';
import Card from './Card';
import Button from './Button';
import Loader from './Loader';
import { useNotification } from '../context/NotificationContext';
import './RoadmapCard.css';

const RoadmapCard = ({ matterId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const { notifyError } = useNotification();

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/legal-guidance/${matterId}/roadmap`, {}, { timeout: 60000 });
      setData(res.data);
    } catch (err) {
      notifyError('Failed to generate Roadmap');
    } finally {
      setLoading(false);
    }
  };

  if (!data && !loading) {
    return (
      <Card className="h-100 text-center py-5">
        <h5 className="text-muted mb-3">Legal Roadmap</h5>
        <p className="text-muted small">See the typical chronological steps for matters like yours.</p>
        <Button onClick={handleGenerate} variant="outline-primary">Generate Roadmap</Button>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="h-100 text-center py-5">
        <Loader />
        <p className="mt-3 text-muted">AI is plotting the roadmap...</p>
      </Card>
    );
  }

  return (
    <Card title="Legal Roadmap" className="h-100 border-success">
      <div className="roadmap-container">
        {data.roadmap && data.roadmap.map((stage, idx) => (
          <div key={idx} className="roadmap-item">
            <div className="roadmap-marker">{idx + 1}</div>
            <div className="roadmap-content">
              <strong>{stage.stage}</strong>
              <p className="text-muted small mb-0">{stage.description}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-3 border-top text-muted small fst-italic">
        ℹ️ {data.disclaimer}
      </div>
    </Card>
  );
};

export default RoadmapCard;
