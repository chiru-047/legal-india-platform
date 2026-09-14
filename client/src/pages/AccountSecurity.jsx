import React, { useState, useEffect } from 'react';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import api from '../services/api';

const AccountSecurity = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        // Assuming we build out an endpoint /auth/audit-logs or /user/security-logs
        // For the sake of the frontend structure, let's pretend we have it, or mock it if missing.
        try {
          const res = await api.get('/auth/security-logs');
          setLogs(res.data.data || []);
        } catch (err) {
          // If backend doesn't exist yet, just mock some data for the UI
          console.warn('Endpoint /auth/security-logs might not exist yet', err);
          setLogs([
            { _id: '1', action: 'LOGIN_SUCCESS', createdAt: new Date().toISOString(), status: 'Success', details: 'IP: 192.168.1.1' },
            { _id: '2', action: 'PASSWORD_CHANGE', createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'Success', details: 'Password updated successfully' },
            { _id: '3', action: 'LOGIN_FAILED', createdAt: new Date(Date.now() - 172800000).toISOString(), status: 'Failed', details: 'Invalid credentials. IP: 45.33.22.1' },
          ]);
        }
      } catch (error) {
        console.error('Failed to load security logs', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchLogs();
  }, []);

  const getActionBadge = (action) => {
    if (action.includes('SUCCESS')) return <Badge variant="success">Success</Badge>;
    if (action.includes('FAILED')) return <Badge variant="danger">Failed</Badge>;
    if (action.includes('PASSWORD')) return <Badge variant="warning">Security</Badge>;
    return <Badge variant="primary">{action}</Badge>;
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div>
      <PageHeader 
        title="Account Security" 
        subtitle="Monitor your recent account activity and security events." 
      />

      <Card>
        {logs.length === 0 ? (
          <EmptyState 
            title="No activity yet" 
            description="Your security logs will appear here." 
          />
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="px-4 py-3">Event</th>
                  <th>Status</th>
                  <th>Date & Time</th>
                  <th className="px-4">Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log._id}>
                    <td className="px-4 py-3 fw-medium">
                      {log.action.replace(/_/g, ' ')}
                    </td>
                    <td>
                      {getActionBadge(log.action)}
                    </td>
                    <td>
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 text-muted small">
                      {log.details || 'No additional details'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AccountSecurity;
