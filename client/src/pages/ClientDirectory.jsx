import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import SearchBar from '../components/SearchBar';
import Button from '../components/Button';
import { useNotification } from '../context/NotificationContext';

const ClientDirectory = () => {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notifyError } = useNotification();

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await api.get('/lawyer/clients');
        setClients(res.data || []);
        setFilteredClients(res.data || []);
      } catch (error) {
        notifyError('Failed to load clients');
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, [notifyError]);

  const handleSearch = useCallback((term) => {
    const lowerTerm = term.toLowerCase();
    const filtered = clients.filter(c => 
      c.fullName?.toLowerCase().includes(lowerTerm) || 
      c.email?.toLowerCase().includes(lowerTerm) ||
      c.city?.toLowerCase().includes(lowerTerm)
    );
    setFilteredClients(filtered);
  }, [clients]);

  return (
    <div>
      <PageHeader title="Client Directory" subtitle="Manage citizens assigned to your legal matters." />

      <Card className="mb-4">
        <div className="row">
          <div className="col-12 col-md-6">
            <SearchBar placeholder="Search by name, email, or city..." onSearch={handleSearch} />
          </div>
        </div>
      </Card>

      {loading ? (
        <Loader />
      ) : filteredClients.length === 0 ? (
        <EmptyState title="No clients found" description="You have no active clients assigned to you." />
      ) : (
        <div className="row g-4">
          {filteredClients.map(client => (
            <div key={client._id} className="col-12 col-md-4">
              <Card className="h-100 shadow-sm text-center">
                <div className="mb-3">
                  <div 
                    className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center"
                    style={{ width: '60px', height: '60px', fontSize: '24px' }}
                  >
                    {client.fullName?.charAt(0).toUpperCase()}
                  </div>
                </div>
                <h5 className="mb-1">{client.fullName}</h5>
                <p className="text-muted small mb-3">{client.city || 'Location Unknown'}</p>
                
                <div className="d-flex justify-content-center gap-3 mb-3 small text-muted">
                  <span title="Email">📧 {client.email}</span>
                  {client.phone && <span title="Phone">📞 {client.phone}</span>}
                </div>

                <div className="bg-light p-2 rounded mb-4">
                  <span className="fw-bold">{client.matterCount}</span> Active Matters
                </div>

                <Link to={`/lawyer/clients/${client._id}`}>
                  <Button variant="outline-primary" fullWidth>View Workspace</Button>
                </Link>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ClientDirectory;
