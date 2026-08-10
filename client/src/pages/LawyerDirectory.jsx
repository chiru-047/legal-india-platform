import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import SearchBar from '../components/SearchBar';
import LawyerCard from '../components/LawyerCard';
import FilterSidebar from '../components/FilterSidebar';
import Select from '../components/Select';
import Button from '../components/Button';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import api from '../services/api';
import './LawyerDirectory.css';

const useQuery = () => new URLSearchParams(useLocation().search);

const LawyerDirectory = () => {
  const navigate = useNavigate();
  const queryParams = useQuery();

  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [searchTerm, setSearchTerm] = useState(queryParams.get('search') || '');
  const [sort, setSort] = useState(queryParams.get('sort') || 'newest');
  const [filters, setFilters] = useState({
    experience: queryParams.get('experience') || '',
    practiceAreas: queryParams.getAll('practiceArea') || [],
    isVerified: queryParams.get('isVerified') === 'true'
  });

  const fetchLawyers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      if (searchTerm) params.append('search', searchTerm);
      if (sort) params.append('sort', sort);
      if (filters.experience) params.append('experience', filters.experience);
      if (filters.isVerified) params.append('isVerified', 'true');
      filters.practiceAreas.forEach(pa => params.append('practiceArea', pa));

      // Update URL for sharable links
      navigate({ search: params.toString() }, { replace: true });

      const res = await api.get(`/lawyers?${params.toString()}`);
      setLawyers(res.data);
      setTotalPages(res.pages);
      setTotalCount(res.total);
    } catch (error) {
      console.error('Failed to fetch lawyers', error);
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, sort, filters, navigate]);

  useEffect(() => {
    fetchLawyers();
  }, [fetchLawyers]);

  const handleSearch = (term) => {
    setSearchTerm(term);
    setPage(1);
  };

  const applyFilters = () => {
    setPage(1);
    fetchLawyers();
  };

  const clearFilters = () => {
    setFilters({ experience: '', practiceAreas: [], isVerified: false });
    setSearchTerm('');
    setPage(1);
  };

  return (
    <div className="directory-wrapper">
      <PageHeader 
        title="Find a Lawyer" 
        subtitle="Search our directory of verified legal professionals." 
      />

      <div className="search-container">
        <SearchBar 
          placeholder="Search by name, city..." 
          onSearch={handleSearch} 
          initialValue={searchTerm} 
        />
      </div>

      <div className="directory-layout">
        <div className="sidebar-column">
          <FilterSidebar 
            filters={filters} 
            setFilters={setFilters} 
            onApply={applyFilters} 
            onClear={clearFilters}
          />
        </div>

        <div className="results-column">
          <div className="results-header">
            <span className="results-count">Showing {lawyers.length} of {totalCount} lawyers</span>
            <div className="sort-container">
              <Select 
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                options={[
                  { value: 'newest', label: 'Newest Added' },
                  { value: 'experience_desc', label: 'Highest Experience' },
                  { value: 'fee_asc', label: 'Lowest Fee' },
                  { value: 'fee_desc', label: 'Highest Fee' },
                  { value: 'alphabetical', label: 'Alphabetical' }
                ]}
              />
            </div>
          </div>

          {loading ? (
            <div className="loading-container"><Loader /></div>
          ) : lawyers.length === 0 ? (
            <EmptyState 
              title="No lawyers found" 
              description="Try adjusting your search or filter criteria." 
              actionText="Clear Filters"
              onAction={clearFilters}
            />
          ) : (
            <>
              <div className="lawyer-cards-grid">
                {lawyers.map(lawyer => (
                  <LawyerCard key={lawyer._id} lawyer={lawyer} onClick={() => navigate(`/lawyers/${lawyer._id}`)} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pagination-container">
                  <Button 
                    variant="outline" 
                    disabled={page === 1} 
                    onClick={() => setPage(p => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="page-indicator">
                    Page {page} of {totalPages}
                  </span>
                  <Button 
                    variant="outline" 
                    disabled={page === totalPages} 
                    onClick={() => setPage(p => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LawyerDirectory;
