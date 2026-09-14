import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Card from './Card';
import Button from './Button';
import Loader from './Loader';
import EmptyState from './EmptyState';
import Badge from './Badge';

const SimilarCasesPanel = ({ legalMatterId }) => {
  const [similarCases, setSimilarCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchSimilarCases = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/intelligence/similar-cases/${legalMatterId}`);
        setSimilarCases(res.data || []);
      } catch (err) {
        console.error('Error fetching similar cases:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (legalMatterId) {
      fetchSimilarCases();
    }
  }, [legalMatterId]);

  if (loading) return <Card title="Similar Cases"><div className="py-4 text-center"><Loader /></div></Card>;
  
  if (error) return (
    <Card title="Similar Cases">
      <div className="alert alert-danger mb-0">Failed to load similar cases. Please try again later.</div>
    </Card>
  );

  if (similarCases.length === 0) return (
    <Card title="Similar Cases">
      <EmptyState 
        title="No Similar Cases Found" 
        description="We couldn't find any historical cases similar to this matter in our database."
      />
    </Card>
  );

  return (
    <Card title="Similar Cases from Legal Databases" className="mb-4">
      <p className="text-muted small mb-4">
        These cases were found using AI similarity matching against verified legal databases. They share similarities with your current legal matter.
      </p>
      
      <div className="d-flex flex-column gap-3">
        {similarCases.map((caseItem, idx) => (
          <div key={caseItem.id || idx} className="border rounded p-3 bg-light">
            <div className="d-flex justify-content-between align-items-start mb-2">
              <h5 className="mb-0 text-primary">{caseItem.caseName}</h5>
              <Badge variant={caseItem.similarityScore >= 50 ? 'success' : 'secondary'}>
                {caseItem.similarityScore}% Match
              </Badge>
            </div>
            
            <div className="d-flex gap-3 mb-2 small text-muted">
              <span><strong>Court:</strong> {caseItem.court}</span>
              <span><strong>Year:</strong> {caseItem.year}</span>
              {caseItem.caseNumber && <span><strong>Case No:</strong> {caseItem.caseNumber}</span>}
            </div>
            
            <p className="mb-3 small">
              {caseItem.description}
            </p>
            
            <div className="d-flex flex-wrap gap-1 mb-3">
              {caseItem.keywords && caseItem.keywords.map(kw => (
                <span key={kw} className="badge bg-secondary opacity-75">{kw}</span>
              ))}
            </div>

            <div className="d-flex justify-content-end">
              <Button variant="outline" size="sm" onClick={() => window.open(`https://indiankanoon.org/search/?formInput=${encodeURIComponent(caseItem.caseName)}`, '_blank')}>
                Research on IndianKanoon &nearr;
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default SimilarCasesPanel;
