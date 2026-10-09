import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import AppointmentCard from '../components/AppointmentCard';
import SearchBar from '../components/SearchBar';
import { useNotification } from '../context/NotificationContext';

const LawyerAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  
  const { notifyError } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments/lawyer');
      setAppointments(res.data || []);
      setFilteredAppointments(res.data || []);
    } catch (err) {
      notifyError('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback((term) => {
    filterData(term, statusFilter);
  }, [appointments, statusFilter]);

  const handleFilterChange = (e) => {
    const newStatus = e.target.value;
    setStatusFilter(newStatus);
    filterData('', newStatus);
  };

  const filterData = (term, status) => {
    const lower = term.toLowerCase();
    let filtered = appointments;
    
    if (status !== 'All') {
      filtered = filtered.filter(a => a.status === status);
    }
    
    if (term) {
      filtered = filtered.filter(a => 
        a.citizenId?.fullName?.toLowerCase().includes(lower) || 
        a.legalMatterId?.title?.toLowerCase().includes(lower)
      );
    }
    
    setFilteredAppointments(filtered);
  };

  const handleCardClick = async (app, action) => {
    if (action) {
      try {
        await api.put(`/appointments/${app._id}/status`, { status: action === 'Accept' ? 'Accepted' : 'Rejected' });
        notifySuccess(`Consultation request ${action === 'Accept' ? 'accepted' : 'rejected'}.`);
        fetchAppointments();
      } catch (err) {
        notifyError('Failed to update consultation status.');
      }
    } else {
      navigate(`/lawyer/appointments/${app._id}`);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div>
      <PageHeader title="Consultation Requests" subtitle="Manage your incoming consultation requests and schedule." />

      <div className="mb-4 bg-white p-3 rounded shadow-sm border d-flex gap-3 align-items-center">
        <div className="flex-grow-1">
          <SearchBar placeholder="Search by client name or matter..." onSearch={handleSearch} />
        </div>
        <div style={{ minWidth: '200px' }}>
          <select className="form-select" value={statusFilter} onChange={handleFilterChange}>
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled/Rejected</option>
          </select>
        </div>
      </div>

      {filteredAppointments.length === 0 ? (
        <EmptyState title="No Appointments Found" description="There are no consultations matching your filters." />
      ) : (
        <div className="row g-4">
          {filteredAppointments.map(app => (
            <div key={app._id} className="col-12 col-md-6 col-lg-4">
              <AppointmentCard 
                appointment={app} 
                role="lawyer" 
                onClick={handleCardClick} 
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LawyerAppointments;
