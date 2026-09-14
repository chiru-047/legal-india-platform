import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import { useForm } from 'react-hook-form';
import { CASE_STATUSES, PRIORITIES } from '../constants/dashboard';
import { CASE_TYPES } from '../constants/caseTypes';
import { useNotification } from '../context/NotificationContext';

const MyLegalMatters = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { notifySuccess, notifyError } = useNotification();
  
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const fetchCases = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filterStatus) params.append('status', filterStatus);

      const res = await api.get(`/cases?${params.toString()}`);
      setCases(res.data);
    } catch (error) {
      console.error('Failed to fetch legal matters', error);
      notifyError('Failed to load legal matters');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filterStatus, notifyError]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const handleCreateCase = async (data) => {
    try {
      await api.post('/cases', data);
      notifySuccess('Legal Matter created successfully');
      setIsModalOpen(false);
      reset();
      fetchCases();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to create legal matter');
    }
  };

  const handleDeleteCase = async (id) => {
    if (!window.confirm('Are you sure you want to delete this legal matter? All associated documents, AI analyses, and court orders will be permanently deleted.')) return;
    
    try {
      await api.delete(`/cases/${id}`);
      notifySuccess('Legal Matter deleted successfully');
      fetchCases();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to delete legal matter');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <PageHeader title="My Legal Matters" subtitle="Manage your legal cases and proceedings" />
        <Button onClick={() => setIsModalOpen(true)}>Create Legal Matter</Button>
      </div>

      <Card className="mb-4">
        <div className="row g-3">
          <div className="col-12 col-md-8">
            <SearchBar 
              placeholder="Search legal matters by title, court..." 
              onSearch={setSearchTerm} 
            />
          </div>
          <div className="col-12 col-md-4">
            <Select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              options={[
                { value: '', label: 'All Statuses' },
                ...CASE_STATUSES.map(s => ({ value: s, label: s }))
              ]}
            />
          </div>
        </div>
      </Card>

      {loading ? (
        <Loader />
      ) : cases.length === 0 ? (
        <EmptyState 
          title="No Legal Matters found" 
          description="You don't have any legal matters matching your search criteria." 
          actionText="Clear Filters"
          onAction={() => { setSearchTerm(''); setFilterStatus(''); }}
        />
      ) : (
        <div className="table-responsive bg-white rounded shadow-sm border">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="px-4 py-3">Legal Matter Details</th>
                <th>Type & Priority</th>
                <th>Status</th>
                <th>Filing Date</th>
                <th className="text-end px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cases.map(c => (
                <tr key={c._id}>
                  <td className="px-4 py-3">
                    <div className="d-block text-primary fw-bold mb-1">{c.title}</div>
                    <div className="small text-muted">{c.courtName || 'Court not specified'}</div>
                  </td>
                  <td>
                    <div className="d-block">{c.caseType}</div>
                    <Badge variant={c.priority === 'High' ? 'danger' : c.priority === 'Low' ? 'info' : 'warning'}>
                      {c.priority} Priority
                    </Badge>
                  </td>
                  <td>
                    <Badge variant={c.status === 'Closed' ? 'secondary' : c.status === 'Draft' ? 'warning' : 'success'}>
                      {c.status}
                    </Badge>
                  </td>
                  <td>
                    {c.filingDate ? new Date(c.filingDate).toLocaleDateString() : 'Not filed'}
                  </td>
                  <td className="text-end px-4">
                    <div className="d-flex justify-content-end gap-2">
                      <Link to={`/citizen/legal-matters/${c._id}`}>
                        <Button size="sm" variant="outline">Manage</Button>
                      </Link>
                      <Button 
                        size="sm" 
                        variant="danger" 
                        onClick={() => handleDeleteCase(c._id)}
                        title="Delete Matter"
                      >
                        🗑️
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Create New Legal Matter"
      >
        <form onSubmit={handleSubmit(handleCreateCase)}>
          <Input 
            label="Matter Title *" 
            placeholder="e.g. Property Dispute vs Builder"
            error={errors.title?.message}
            {...register('title', { required: 'Title is required' })} 
          />
          <Textarea 
            label="Description *" 
            placeholder="Brief overview of the matter"
            error={errors.description?.message}
            {...register('description', { required: 'Description is required' })} 
          />
          <div className="row">
            <div className="col-12 col-md-6">
              <Select 
                label="Matter Type *" 
                options={[{value:'', label:'Select Type'}, ...Object.values(CASE_TYPES).map(t => ({value: t, label: t}))]}
                error={errors.caseType?.message}
                {...register('caseType', { required: 'Type is required' })} 
              />
            </div>
            <div className="col-12 col-md-6">
              <Select 
                label="Priority" 
                options={PRIORITIES.map(p => ({value: p, label: p}))}
                {...register('priority')} 
              />
            </div>
          </div>
          <Input 
            label="Court Name (Optional)" 
            placeholder="e.g. Delhi High Court"
            {...register('courtName')} 
          />
          <Input 
            label="City" 
            placeholder="e.g. New Delhi"
            {...register('city')} 
          />
          <div className="d-flex justify-content-end gap-2 mt-4">
            <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Matter'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MyLegalMatters;
