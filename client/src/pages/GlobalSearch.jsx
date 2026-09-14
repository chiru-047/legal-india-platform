import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import SearchBar from '../components/SearchBar';
import Card from '../components/Card';
import Badge from '../components/Badge';

const GlobalSearch = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialQuery = queryParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSearch = async (searchQuery) => {
    setQuery(searchQuery);
    if (!searchQuery.trim()) {
      setResults(null);
      return;
    }
    
    setLoading(true);
    try {
      const res = await api.get(`/search?q=${encodeURIComponent(searchQuery)}`);
      setResults(res.data.data);
    } catch (error) {
      console.error('Search failed', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title="Global Search" subtitle="Search across cases, documents, and lawyers" />
      
      <div className="mb-4">
        <SearchBar 
          placeholder="Search for anything..." 
          onSearch={handleSearch} 
          value={query}
        />
      </div>

      {loading ? (
        <Loader />
      ) : !results ? (
        <EmptyState title="Search Legal India" description="Enter a query to start searching." />
      ) : (
        <div className="d-flex flex-column gap-4">
          
          {/* Cases Results */}
          <div>
            <h4 className="mb-3">Legal Matters ({results.cases?.length || 0})</h4>
            {results.cases?.length === 0 ? (
              <p className="text-muted">No cases found.</p>
            ) : (
              <div className="row g-3">
                {results.cases.map(c => (
                  <div key={c._id} className="col-12 col-md-6">
                    <Card>
                      <Link to={`/citizen/legal-matters/${c._id}`} className="text-decoration-none h5 mb-2 d-block">{c.title}</Link>
                      <div className="d-flex gap-2">
                        <Badge variant="primary">{c.status}</Badge>
                        <Badge variant="info">{c.caseType}</Badge>
                      </div>
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </div>

          <hr />

          {/* Documents Results */}
          <div>
            <h4 className="mb-3">Documents ({results.documents?.length || 0})</h4>
            {results.documents?.length === 0 ? (
              <p className="text-muted">No documents found.</p>
            ) : (
              <div className="row g-3">
                {results.documents.map(d => (
                  <div key={d._id} className="col-12 col-md-6">
                    <Card>
                      <Link to={`/citizen/documents`} className="text-decoration-none fw-bold d-block mb-1">
                        <i className="bi bi-file-earmark-text me-2"></i>{d.documentName}
                      </Link>
                      <small className="text-muted">Category: {d.category}</small>
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </div>

          <hr />

          {/* Lawyers Results */}
          <div>
            <h4 className="mb-3">Lawyers ({results.lawyers?.length || 0})</h4>
            {results.lawyers?.length === 0 ? (
              <p className="text-muted">No lawyers found.</p>
            ) : (
              <div className="row g-3">
                {results.lawyers.map(l => (
                  <div key={l._id} className="col-12 col-md-6">
                    <Card>
                      <Link to={`/lawyers/${l._id}`} className="text-decoration-none h5 mb-2 d-block">{l.fullName}</Link>
                      <p className="text-muted mb-1 small">{l.city}</p>
                      <div className="d-flex flex-wrap gap-1 mt-2">
                        {l.practiceAreas?.map((area, idx) => (
                          <Badge key={idx} variant="light">{area}</Badge>
                        ))}
                      </div>
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
