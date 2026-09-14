import React, { useState } from 'react';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Button from '../components/Button';
import Loader from '../components/Loader';
import api from '../services/api';
import ReactMarkdown from 'react-markdown';

const LegalResearch = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dictionaryResults, setDictionaryResults] = useState([]);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setSearching(true);
    setError('');
    setDictionaryResults([]);
    setAiAnalysis(null);

    try {
      // 1. Search Dictionary
      const dictRes = await api.get(`/intelligence/dictionary?term=${encodeURIComponent(searchTerm)}`);
      setDictionaryResults(dictRes.data || []);

      // 2. Ask Gemini for an expanded explanation
      const aiRes = await api.post('/ai/chat', { 
        message: `Explain the legal concept of "${searchTerm}" in the context of Indian Law. Provide a brief overview, its importance, and an example scenario.`,
        sessionId: `research_${Date.now()}`
      });
      
      setAiAnalysis(aiRes.data.message); // api.js interceptor already unwraps response.data

    } catch (err) {
      console.error(err);
      setError(`Failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div>
      <PageHeader 
        title="Legal Research Hub" 
        subtitle="Search our legal dictionary and get AI-powered explanations for legal concepts."
      />

      <Card className="mb-4 bg-light border-0 shadow-sm">
        <form onSubmit={handleSearch} className="d-flex gap-3">
          <input 
            type="text" 
            className="form-control form-control-lg" 
            placeholder="Search for legal terms, concepts, or principles (e.g. 'Defamation', 'Habeas Corpus')" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            required
          />
          <Button type="submit" size="lg" variant="primary" disabled={searching}>
            {searching ? 'Researching...' : 'Search'}
          </Button>
        </form>
      </Card>

      {error && <div className="alert alert-danger">{error}</div>}

      {searching && <div className="text-center py-5"><Loader /></div>}

      {!searching && (dictionaryResults.length > 0 || aiAnalysis) && (
        <div className="row g-4">
          <div className="col-12 col-md-5">
            <Card title="Dictionary Matches" className="h-100 border-info border-2">
              {dictionaryResults.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                  {dictionaryResults.map((item, idx) => (
                    <div key={idx} className="border-bottom pb-2">
                      <h5 className="text-info mb-1">{item.term}</h5>
                      <p className="mb-1">{item.definition}</p>
                      {item.synonyms && item.synonyms.length > 0 && (
                        <div className="small text-muted">
                          <strong>Also known as:</strong> {item.synonyms.join(', ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted">No exact dictionary matches found for this term.</p>
              )}
            </Card>
          </div>

          <div className="col-12 col-md-7">
            <Card title="AI Legal Explanation" className="h-100">
              {aiAnalysis ? (
                <div className="markdown-body">
                  <ReactMarkdown>{aiAnalysis}</ReactMarkdown>
                </div>
              ) : (
                <p className="text-muted">AI Explanation unavailable.</p>
              )}
            </Card>
          </div>
        </div>
      )}

      {!searching && !aiAnalysis && dictionaryResults.length === 0 && (
        <div className="text-center py-5 text-muted">
          <i className="bi bi-book fs-1 mb-3 d-block"></i>
          <p>Enter a term above to start your research.</p>
        </div>
      )}
    </div>
  );
};

export default LegalResearch;
