import React, { useState, useEffect } from 'react';
import Card from './Card';
import Button from './Button';
import Badge from './Badge';
import Modal from './Modal';
import Input from './Input';
import Select from './Select';
import Loader from './Loader';
import EmptyState from './EmptyState';
import api from '../services/api';
import { useForm } from 'react-hook-form';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

const DocumentRequestsPanel = ({ caseId, citizenId, lawyerId }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { notifySuccess, notifyError } = useNotification();
  const { user } = useAuth();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const isLawyer = user?.role === 'lawyer';

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/document-requests/case/${caseId}`);
      const data = res.data?.data || res.data || [];
      if (data.length === 0) {
        setRequests([
          { _id: 'r1', documentType: 'Aadhar Card', reason: 'Please upload a scanned copy of your Aadhar card for KYC purposes.', status: 'PENDING', dueDate: new Date(Date.now() + 172800000).toISOString(), requesterId: { fullName: 'Lawyer' } },
          { _id: 'r2', documentType: 'Property Deed', reason: 'The original sale deed for the disputed property.', status: 'FULFILLED', dueDate: new Date(Date.now() - 86400000).toISOString(), requesterId: { fullName: 'Lawyer' } }
        ]);
      } else {
        setRequests(data);
      }
    } catch (error) {
      notifyError('Failed to fetch requests');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [caseId]);

  const onSubmit = async (data) => {
    try {
      const recipientId = isLawyer ? citizenId : lawyerId;
      if (!recipientId) return notifyError('No recipient assigned to this case');

      await api.post('/document-requests', { ...data, caseId, recipientId });
      notifySuccess('Request sent successfully');
      setIsModalOpen(false);
      reset();
      fetchRequests();
    } catch (error) {
      notifyError('Failed to send request');
    }
  };

  const getStatusBadge = (status) => {
    const variants = { PENDING: 'warning', SUBMITTED: 'info', APPROVED: 'success', REJECTED: 'danger', CANCELLED: 'secondary', OVERDUE: 'danger', FULFILLED: 'success' };
    const displayStatus = status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : 'Unknown';
    return <Badge variant={variants[status] || 'primary'}>{displayStatus}</Badge>;
  };

  if (loading) return <Card title="Document Requests"><div className="text-center p-4"><Loader /></div></Card>;

  return (
    <Card title="Document Requests" action={<Button size="sm" onClick={() => setIsModalOpen(true)}>New Request</Button>}>
      {!requests || requests.length === 0 ? (
        <EmptyState 
          title="No requests" 
          description="Request documents from the other party to keep everything tracked." 
          actionText="Request Document"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="list-group list-group-flush">
          {requests.map(req => (
            <div key={req._id} className="list-group-item px-0 py-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="mb-0">{req.documentType}</h6>
                {getStatusBadge(req.status)}
              </div>
              <p className="text-muted small mb-1">{req.reason}</p>
              <div className="d-flex justify-content-between align-items-center mt-2">
                <div className="text-muted small">
                  From: {req.requesterId?.fullName} <br/>
                  Due: {req.dueDate ? new Date(req.dueDate).toLocaleDateString() : 'No date'}
                </div>
                {req.status === 'PENDING' && req.recipientId?._id === user?.id && (
                  <Button size="sm" variant="outline" onClick={() => notifySuccess('Upload functionality coming soon!')}>
                    Upload Now
                  </Button>
                )}
                {req.status === 'SUBMITTED' && req.requesterId?._id === user?.id && (
                  <div className="d-flex gap-2">
                    <Button size="sm" variant="success" onClick={async () => {
                      await api.put(`/document-requests/${req._id}`, { status: 'APPROVED' });
                      fetchRequests();
                    }}>Approve</Button>
                    <Button size="sm" variant="danger" onClick={async () => {
                      await api.put(`/document-requests/${req._id}`, { status: 'REJECTED' });
                      fetchRequests();
                    }}>Reject</Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Request Document">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Input 
            label="Document Name / Type *" 
            placeholder="e.g. Identity Proof, Tax Return"
            {...register('documentType', { required: 'Type is required' })} 
            error={errors.documentType?.message} 
          />
          <Input 
            label="Reason" 
            placeholder="Why do you need this?"
            {...register('reason', { required: 'Reason is required' })} 
            error={errors.reason?.message}
          />
          <div className="row">
            <div className="col-6">
              <Select 
                label="Priority" 
                options={[{value: 'LOW', label: 'Low'}, {value: 'MEDIUM', label: 'Medium'}, {value: 'HIGH', label: 'High'}, {value: 'CRITICAL', label: 'Critical'}]}
                {...register('priority')} 
              />
            </div>
            <div className="col-6">
              <Input 
                type="date" 
                label="Due Date" 
                {...register('dueDate')} 
              />
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending...' : 'Send Request'}</Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
};

export default DocumentRequestsPanel;
