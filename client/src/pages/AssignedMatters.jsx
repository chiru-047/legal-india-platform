import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import SearchBar from '../components/SearchBar';
import Badge from '../components/Badge';
import { useNotification } from '../context/NotificationContext';

const AssignedMatters = () => {
  const [matters, setMatters] = useState([]);
  const [filteredMatters, setFilteredMatters] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notifyError } = useNotification();

  useEffect(() => {
    const fetchMatters = async () => {
      try {
        const res = await api.get('/lawyer/legal-matters');
        setMatters(res.data || []);
        setFilteredMatters(res.data || []);
      } catch (error) {
        notifyError('Failed to load matters');
      } finally {
        setLoading(false);
      }
    };
    fetchMatters();
  }, [notifyError]);

  const handleSearch = useCallback((term) => {
    const lowerTerm = term.toLowerCase();
    const filtered = matters.filter(m => 
      m.title?.toLowerCase().includes(lowerTerm) || 
      m.caseType?.toLowerCase().includes(lowerTerm) ||
      m.citizenOwner?.fullName?.toLowerCase().includes(lowerTerm)
    );
    setFilteredMatters(filtered);
  }, [matters]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'Open': return 'success';
      case 'In Progress': return 'primary';
      case 'Closed': return 'secondary';
      default: return 'light';
    }
  };

  return (
    <div>
      <PageHeader title="Assigned Legal Matters" subtitle="Track all legal matters actively assigned to your practice." />

      <Card className="mb-4">
        <div className="row">
          <div className="col-12 col-md-6">
            <SearchBar placeholder="Search by title, category, or client name..." onSearch={handleSearch} />
          </div>
        </div>
      </Card>

      {loading ? (
        <Loader />
      ) : filteredMatters.length === 0 ? (
        <EmptyState title="No matters found" description="You have no assigned legal matters matching this search." />
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle bg-white shadow-sm rounded">
            <thead className="table-light">
              <tr>
                <th>Matter Title</th>
                <th>Client</th>
                <th>Category</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMatters.map(matter => (
                <tr key={matter._id}>
                  <td>
                    <strong>{matter.title}</strong>
                    <div className="text-muted small">Updated {new Date(matter.updatedAt).toLocaleDateString()}</div>
                  </td>
                  <td>{matter.citizenOwner?.fullName || 'Unknown Client'}</td>
                  <td><Badge variant="light">{matter.caseType}</Badge></td>
                  <td><Badge variant={getStatusColor(matter.status)}>{matter.status}</Badge></td>
                  <td>
                    <Link to={`/lawyer/clients/${matter.citizenOwner?._id}`} className="btn btn-sm btn-outline-primary">
                      Open Workspace
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AssignedMatters;
