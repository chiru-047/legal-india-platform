import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import '../styles/dashboards.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(res => setStats(res.data || res)) // Handle response structure
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullScreen />;
  if (!stats || !stats.totals) return <p style={{ padding: '2rem', textAlign: 'center' }}>Failed to load dashboard data.</p>;

  const COLORS = ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#6c757d'];

  return (
    <div>
      <PageHeader title="Platform Analytics" subtitle="Overview of platform activity and metrics." />
      
      <div className="dashboard-stats-grid">
        <div className="stat-card stat-primary">
          <div className="stat-value">{stats.totals.citizens}</div>
          <div className="stat-label">Total Citizens</div>
        </div>
        <div className="stat-card stat-success">
          <div className="stat-value">{stats.totals.lawyers}</div>
          <div className="stat-label">Total Lawyers</div>
        </div>
        <div className="stat-card stat-warning">
          <div className="stat-value">{stats.totals.pendingLawyers}</div>
          <div className="stat-label">Pending Verification</div>
        </div>
        <div className="stat-card stat-info">
          <div className="stat-value">{stats.totals.matters}</div>
          <div className="stat-label">Legal Matters</div>
        </div>
      </div>

      <div className="dashboard-content-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Legal Matters by Status</h3>
          </div>
          <div className="panel-body" style={{ height: '350px' }}>
            {stats.charts.mattersByStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.charts.mattersByStatus}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={60}
                    fill="#8884d8"
                    dataKey="count"
                    nameKey="_id"
                    label
                    paddingAngle={5}
                  >
                    {stats.charts.mattersByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="dashboard-empty" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                No data available
              </div>
            )}
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-header">
            <h3 className="panel-title">Engagement Overview</h3>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', backgroundColor: 'var(--bg-color)', borderRadius: '8px' }}>
              <h4 style={{ margin: 0, color: 'var(--muted-color)', fontWeight: 500 }}>Total Consultations</h4>
              <h2 style={{ margin: 0, color: 'var(--text-dark)', fontWeight: 800 }}>{stats.totals.appointments}</h2>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', backgroundColor: 'var(--bg-color)', borderRadius: '8px' }}>
              <h4 style={{ margin: 0, color: 'var(--muted-color)', fontWeight: 500 }}>Total Reviews</h4>
              <h2 style={{ margin: 0, color: 'var(--text-dark)', fontWeight: 800 }}>{stats.totals.reviews}</h2>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
