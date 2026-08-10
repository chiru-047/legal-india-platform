import React, { useState } from 'react';
import api from '../services/api';
import Card from './Card';
import Button from './Button';
import Loader from './Loader';
import { useNotification } from '../context/NotificationContext';

const EvidenceCard = ({ matterId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const { notifyError } = useNotification();

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/legal-guidance/${matterId}/evidence-check`, {}, { timeout: 60000 });
      setData(res.data);
    } catch (err) {
      notifyError('Failed to generate Evidence Check');
    } finally {
      setLoading(false);
    }
  };

  if (!data && !loading) {
    return (
      <Card className="h-100 text-center py-5">
        <h5 className="text-muted mb-3">Evidence Completeness</h5>
        <p className="text-muted small">Check if your evidence is strong enough to proceed.</p>
        <Button onClick={handleGenerate} variant="outline-primary">Check Evidence</Button>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="h-100 text-center py-5">
        <Loader />
        <p className="mt-3 text-muted">AI is analyzing evidence...</p>
      </Card>
    );
  }

  return (
    <Card title="Evidence Completeness Analysis" className="h-100 border-info">
      {data.strongEvidence && data.strongEvidence.length > 0 && (
        <div className="mb-3">
          <strong className="text-success d-block mb-1">Strong Evidence</strong>
          <ul className="mb-0 small">
            {data.strongEvidence.map((item, idx) => <li key={idx}>{item}</li>)}
          </ul>
        </div>
      )}

      {data.weakEvidence && data.weakEvidence.length > 0 && (
        <div className="mb-3">
          <strong className="text-danger d-block mb-1">Weak Evidence</strong>
          <ul className="mb-0 small">
            {data.weakEvidence.map((item, idx) => <li key={idx}>{item}</li>)}
          </ul>
        </div>
      )}

      {data.possibleMissingDocuments && data.possibleMissingDocuments.length > 0 && (
        <div className="mb-3">
          <strong className="text-warning d-block mb-1">Possible Missing Documents</strong>
          <ul className="mb-0 small">
            {data.possibleMissingDocuments.map((item, idx) => <li key={idx}>{item}</li>)}
          </ul>
        </div>
      )}

      {data.suggestionsForBetterDocumentation && data.suggestionsForBetterDocumentation.length > 0 && (
        <div className="mb-3">
          <strong className="text-primary d-block mb-1">Suggestions</strong>
          <ul className="mb-0 small">
            {data.suggestionsForBetterDocumentation.map((item, idx) => <li key={idx}>{item}</li>)}
          </ul>
        </div>
      )}

      <div className="mt-4 pt-3 border-top text-muted small fst-italic">
        ℹ️ {data.disclaimer}
      </div>
    </Card>
  );
};

export default EvidenceCard;
