import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import AppointmentCard from '../components/AppointmentCard';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import { useNotification } from '../context/NotificationContext';

const CitizenAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notifyError } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments/citizen');
      setAppointments(res.data || []);
      setFilteredAppointments(res.data || []);
    } catch (err) {
      notifyError('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback((term) => {
    const lower = term.toLowerCase();
    const filtered = appointments.filter(a => 
      a.lawyerId?.fullName?.toLowerCase().includes(lower) || 
      a.legalMatterId?.title?.toLowerCase().includes(lower) ||
      a.status.toLowerCase().includes(lower)
    );
    setFilteredAppointments(filtered);
  }, [appointments]);

  if (loading) return <Loader fullScreen />;

  return (
    <div>
      <PageHeader 
        title="My Consultations" 
        subtitle="Manage your legal consultation requests and upcoming appointments." 
        action={
          <Button variant="primary" onClick={() => navigate('/lawyers')}>
            + Book New Consultation
          </Button>
        }
      />

      <div className="mb-4 bg-white p-3 rounded shadow-sm border">
        <SearchBar placeholder="Search by lawyer name, matter, or status..." onSearch={handleSearch} />
      </div>

      {filteredAppointments.length === 0 ? (
        <EmptyState 
          title="No Appointments Found" 
          description="You have not requested any consultations yet." 
          action={
            <Button variant="primary" onClick={() => navigate('/lawyers')}>
              Find a Lawyer
            </Button>
          }
        />
      ) : (
        <div className="row g-4">
          {filteredAppointments.map(app => (
            <div key={app._id} className="col-12 col-md-6 col-lg-4">
              <AppointmentCard 
                appointment={app} 
                role="citizen" 
                onClick={() => navigate(`/citizen/appointments/${app._id}`)} 
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CitizenAppointments;
