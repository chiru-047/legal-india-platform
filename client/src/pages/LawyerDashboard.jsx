import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import { useNotification } from '../context/NotificationContext';
import '../styles/dashboards.css';

const LawyerDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { notifyError } = useNotification();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/lawyer/dashboard');
        setMetrics(res.data || res); // Handle both response structures just in case
      } catch (error) {
        notifyError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [notifyError]);

  if (loading) return <Loader fullScreen />;

  return (
    <div>
      <PageHeader title="Lawyer Dashboard" subtitle="Manage your practice, clients, and legal matters." />

      <div className="dashboard-stats-grid">
        <div className="stat-card stat-primary">
          <div className="stat-value">{metrics?.activeMattersCount || 0}</div>
          <div className="stat-label">Active Matters</div>
        </div>
        <div className="stat-card stat-success">
          <div className="stat-value">{metrics?.activeClientsCount || 0}</div>
          <div className="stat-label">Active Clients</div>
        </div>
        <div className="stat-card stat-warning">
          <div className="stat-value">{metrics?.appointmentsToday || 0}</div>
          <div className="stat-label">Today's Appointments</div>
        </div>
        <div className="stat-card stat-info">
          <div className="stat-value">{metrics?.pendingRequests || 0}</div>
          <div className="stat-label">Pending Requests</div>
        </div>
      </div>

      <div className="dashboard-content-grid">
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Quick Actions</h3>
          </div>
          <div className="panel-body">
            <div className="action-list">
              <Link to="/lawyer/clients" className="action-card action-secondary">
                <strong>👥 View Client Directory</strong>
                <span>Manage and contact your active clients</span>
              </Link>
              <Link to="/lawyer/matters" className="action-card action-success">
                <strong>⚖️ Manage Assigned Matters</strong>
                <span>Update hearing dates and add private notes</span>
              </Link>
              <Link to="/lawyer/profile" className="action-card action-primary">
                <strong>⚙️ Update Professional Profile</strong>
                <span>Ensure your consultation fee and bio are up to date</span>
              </Link>
            </div>
          </div>
        </div>
        
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Recent Activity</h3>
          </div>
          <div className="panel-body">
            {metrics?.recentActivity && metrics.recentActivity.length > 0 ? (
              <div className="list-group list-group-flush">
                {metrics.recentActivity.map(activity => (
                  <div key={activity._id} className="list-group-item px-0 py-3 border-bottom border-light">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong className="text-dark">{activity.title}</strong>
                      <span className={`badge bg-${activity.status === 'Pending' ? 'warning' : activity.status === 'Accepted' ? 'success' : 'secondary'}`}>
                        {activity.status}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <small className="text-muted">{activity.type}</small>
                      <small className="text-muted">{new Date(activity.date).toLocaleDateString()}</small>
                    </div>
                  </div>
                ))}
                <div className="text-center mt-3">
                  <Link to="/lawyer/appointments" className="text-primary text-decoration-none small fw-bold">View All Appointments &rarr;</Link>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="dashboard-empty" style={{ padding: '2rem 0' }}>
                  <p>No recent activity detected.</p>
                  <small style={{ color: 'var(--muted-color)' }}>New consultation requests and updates will appear here.</small>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LawyerDashboard;
