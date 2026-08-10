import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import Badge from '../components/Badge';
import Button from '../components/Button';
import { useNotification } from '../context/NotificationContext';

const LawyerVerification = () => {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('Pending');
  const { notifySuccess, notifyError } = useNotification();

  const fetchLawyers = () => {
    setLoading(true);
    api.get(`/admin/lawyers?status=${filter}`)
      .then(res => setLawyers(res.data))
      .catch(() => notifyError('Failed to fetch lawyers'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLawyers();
  }, [filter]);

  const handleAction = async (id, status) => {
    try {
      await api.put(`/admin/lawyers/${id}/verify`, { status });
      notifySuccess(`Lawyer status updated to ${status}`);
      fetchLawyers();
    } catch (err) {
      notifyError('Failed to update status');
    }
  };

  return (
    <div>
      <PageHeader title="Lawyer Verification" subtitle="Review and approve lawyer registrations." />

      <div className="mb-4">
        <select className="form-select w-auto" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      {loading ? <Loader /> : (
        <div className="card shadow-sm border-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Bar Council No.</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {lawyers.length === 0 ? (
                  <tr><td colSpan="5" className="text-center py-4">No lawyers found.</td></tr>
                ) : lawyers.map(lawyer => (
                  <tr key={lawyer._id}>
                    <td>
                      <div className="fw-bold">{lawyer.fullName}</div>
                      <small className="text-muted">{lawyer.lawyerProfile?.city}, {lawyer.lawyerProfile?.state}</small>
                    </td>
                    <td>{lawyer.email}</td>
                    <td>{lawyer.lawyerProfile?.barCouncilNumber}</td>
                    <td>
                      <Badge variant={
                        lawyer.lawyerProfile?.verificationStatus === 'Approved' ? 'success' :
                        lawyer.lawyerProfile?.verificationStatus === 'Pending' ? 'warning' : 'danger'
                      }>
                        {lawyer.lawyerProfile?.verificationStatus}
                      </Badge>
                    </td>
                    <td className="text-end">
                      {lawyer.lawyerProfile?.verificationStatus !== 'Approved' && (
                        <Button variant="success" size="sm" className="me-2" onClick={() => handleAction(lawyer._id, 'Approved')}>Approve</Button>
                      )}
                      {lawyer.lawyerProfile?.verificationStatus !== 'Suspended' && lawyer.lawyerProfile?.verificationStatus !== 'Rejected' && (
                        <Button variant="danger" size="sm" onClick={() => handleAction(lawyer._id, 'Suspended')}>Suspend</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default LawyerVerification;
