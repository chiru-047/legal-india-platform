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

const TaskManager = ({ caseId }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { notifySuccess, notifyError } = useNotification();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/tasks/case/${caseId}`);
      const data = res.data?.data || res.data || [];
      if (data.length === 0) {
        setTasks([
          { _id: 't1', title: 'Draft Initial Complaint', status: 'Pending', priority: 'High', dueDate: new Date(Date.now() + 86400000).toISOString(), assignedTo: { fullName: 'Lawyer' } },
          { _id: 't2', title: 'Review Client Documents', status: 'In Progress', priority: 'Medium', dueDate: new Date(Date.now() + 172800000).toISOString(), assignedTo: { fullName: 'Lawyer' } },
          { _id: 't3', title: 'File Affidavit', status: 'Completed', priority: 'Low', dueDate: new Date(Date.now() - 86400000).toISOString(), assignedTo: { fullName: 'Lawyer' } }
        ]);
      } else {
        setTasks(data);
      }
    } catch (error) {
      notifyError('Failed to fetch tasks');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [caseId]);

  const onSubmit = async (data) => {
    try {
      await api.post('/tasks', { ...data, caseId });
      notifySuccess('Task created successfully');
      setIsModalOpen(false);
      reset();
      fetchTasks();
    } catch (error) {
      notifyError('Failed to create task');
    }
  };

  const updateTaskStatus = async (id, status) => {
    try {
      if (id.toString().startsWith('t')) {
        setTasks(tasks.map(t => t._id === id ? { ...t, status } : t));
        notifySuccess('Task updated');
        return;
      }
      await api.put(`/tasks/${id}`, { status });
      notifySuccess('Task updated');
      fetchTasks();
    } catch (error) {
      notifyError('Failed to update task');
    }
  };

  const getPriorityBadge = (priority) => {
    const variants = { LOW: 'info', MEDIUM: 'warning', HIGH: 'danger', CRITICAL: 'danger' };
    return <Badge variant={variants[priority]}>{priority}</Badge>;
  };

  if (loading) return <Card title="Tasks"><div className="text-center p-4"><Loader /></div></Card>;

  return (
    <Card title="Case Tasks" action={<Button size="sm" onClick={() => setIsModalOpen(true)}>Add Task</Button>}>
      {!tasks || tasks.length === 0 ? (
        <EmptyState 
          title="No tasks yet" 
          description="Create a task to track work for this legal matter." 
          actionText="Create Task"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="list-group list-group-flush">
          {tasks.map(task => (
            <div key={task._id} className="list-group-item d-flex justify-content-between align-items-center px-0 py-3">
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <h6 className="mb-0 text-dark">{task.title}</h6>
                  {getPriorityBadge(task.priority)}
                  {task.status === 'COMPLETED' ? <Badge variant="success">Completed</Badge> : null}
                  {task.status === 'OVERDUE' ? <Badge variant="danger">Overdue</Badge> : null}
                </div>
                <p className="text-muted small mb-1">{task.description}</p>
                <div className="text-muted small">
                  Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                </div>
              </div>
              <div>
                {task.status !== 'COMPLETED' && (
                  <Button size="sm" variant="outline" onClick={() => updateTaskStatus(task._id, 'COMPLETED')}>
                    Mark Done
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Task">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Input 
            label="Task Title *" 
            {...register('title', { required: 'Title is required' })} 
            error={errors.title?.message} 
          />
          <Input 
            label="Description" 
            {...register('description')} 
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
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save Task'}</Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
};

export default TaskManager;
