import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Loader from '../components/Loader';
import ActionCenter from '../components/ActionCenter';
import '../styles/dashboards.css';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalMatters: 0,
    activeMatters: 0,
    closedMatters: 0,
    documents: 0
  });
  const [recentMatters, setRecentMatters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [widgets, setWidgets] = useState(() => {
    const saved = localStorage.getItem('citizen_dashboard_widgets');
    return saved ? JSON.parse(saved) : {
      stats: true,
      actionCenter: true,
      recentCases: true,
      upcomingHearings: true
    };
  });

  const toggleWidget = (key) => {
    const newWidgets = { ...widgets, [key]: !widgets[key] };
    setWidgets(newWidgets);
    localStorage.setItem('citizen_dashboard_widgets', JSON.stringify(newWidgets));
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const casesRes = await api.get('/cases?limit=5');
        const docsRes = await api.get('/documents?limit=1');
        
        const allCases = casesRes.data || [];
        const active = allCases.filter(c => c.status !== 'Closed').length;
        const closed = allCases.filter(c => c.status === 'Closed').length;

        setStats({
          totalMatters: casesRes.total || 0,
          activeMatters: active,
          closedMatters: closed,
          documents: docsRes.total || 0
        });
        
        setRecentMatters(allCases);
      } catch (error) {
        console.error('Failed to load dashboard', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  if (loading) return <Loader fullScreen />;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <PageHeader 
          title={`Welcome back, ${user?.fullName?.split(' ')[0] || 'Citizen'}!`}
          subtitle="Here is an overview of your legal workspace."
        />
        <Button variant="outline" size="sm" onClick={() => setIsCustomizeOpen(!isCustomizeOpen)}>
          <i className="bi bi-sliders me-2"></i>Customize
        </Button>
      </div>

      {isCustomizeOpen && (
        <div className="card mb-4 border-primary bg-light">
          <div className="card-body">
            <h6 className="card-title">Customize Dashboard</h6>
            <p className="text-muted small mb-3">Toggle which widgets you want to see on your dashboard.</p>
            <div className="d-flex flex-wrap gap-4">
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="w-action" checked={widgets.actionCenter} onChange={() => toggleWidget('actionCenter')} />
                <label className="form-check-label" htmlFor="w-action">Action Center</label>
              </div>
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="w-stats" checked={widgets.stats} onChange={() => toggleWidget('stats')} />
                <label className="form-check-label" htmlFor="w-stats">Statistics</label>
              </div>
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="w-cases" checked={widgets.recentCases} onChange={() => toggleWidget('recentCases')} />
                <label className="form-check-label" htmlFor="w-cases">Recent Cases</label>
              </div>
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="w-hearings" checked={widgets.upcomingHearings} onChange={() => toggleWidget('upcomingHearings')} />
                <label className="form-check-label" htmlFor="w-hearings">Upcoming Hearings</label>
              </div>
            </div>
          </div>
        </div>
      )}

      {widgets.actionCenter && <ActionCenter />}

      {widgets.stats && (
        <div className="dashboard-stats-grid">
          <div className="stat-card stat-primary">
            <div className="stat-value">{stats.totalMatters}</div>
            <div className="stat-label">Total Legal Matters</div>
          </div>
          <div className="stat-card stat-warning">
            <div className="stat-value">{stats.activeMatters}</div>
            <div className="stat-label">Active Matters</div>
          </div>
          <div className="stat-card stat-success">
            <div className="stat-value">{stats.closedMatters}</div>
            <div className="stat-label">Closed Matters</div>
          </div>
          <div className="stat-card stat-info">
            <div className="stat-value">{stats.documents}</div>
            <div className="stat-label">Documents Saved</div>
          </div>
        </div>
      )}

      {widgets.recentCases && (
        <div className="dashboard-content-grid">
          <div className="dashboard-panel">
            <div className="panel-header">
              <h3 className="panel-title">Recent Legal Matters</h3>
            </div>
            <div className="panel-body">
              {recentMatters.length === 0 ? (
                <div className="dashboard-empty">
                  <p>You haven't added any legal matters yet.</p>
                  <Link to="/citizen/legal-matters">
                    <Button variant="outline">Create a Legal Matter</Button>
                  </Link>
                </div>
              ) : (
                <div className="data-table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Status</th>
                        <th>Type</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentMatters.map(c => (
                        <tr key={c._id}>
                          <td>
                            <strong style={{ color: 'var(--text-dark)' }}>{c.title}</strong>
                            <div style={{ fontSize: '0.85rem', color: 'var(--muted-color)', marginTop: '4px' }}>
                              {new Date(c.createdAt).toLocaleDateString()}
                            </div>
                          </td>
                          <td>
                            <Badge variant={c.status === 'Closed' ? 'secondary' : c.status === 'Draft' ? 'warning' : 'success'}>
                              {c.status}
                            </Badge>
                          </td>
                          <td>{c.caseType}</td>
                          <td>
                            <Link to={`/citizen/legal-matters/${c._id}`}>
                              <Button size="sm" variant="outline">View</Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div style={{ textAlign: 'right', marginTop: '1rem' }}>
                    <Link to="/citizen/legal-matters" style={{ fontWeight: 500 }}>View all cases &rarr;</Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="dashboard-panel">
            <div className="panel-header">
              <h3 className="panel-title">Quick Actions</h3>
            </div>
            <div className="panel-body">
              <div className="action-list">
                <Link to="/lawyers" className="action-card">
                  <strong>Find a Lawyer</strong>
                  <span>Search directory of verified advocates</span>
                </Link>
                <Link to="/citizen/legal-matters" className="action-card action-secondary">
                  <strong>File New Case</strong>
                  <span>Draft a new case for your records</span>
                </Link>
                <Link to="/citizen/documents" className="action-card action-success">
                  <strong>Upload Document</strong>
                  <span>Securely store evidence or orders</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CitizenDashboard;
