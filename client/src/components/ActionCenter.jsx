import React, { useState, useEffect } from 'react';
import Card from './Card';
import Badge from './Badge';
import Loader from './Loader';
import EmptyState from './EmptyState';
import api from '../services/api';

const ActionCenter = () => {
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActions = async () => {
      try {
        setLoading(true);
        // We will fetch tasks, requests, and deadlines that are overdue or nearing
        const [tasksRes, reqsRes] = await Promise.all([
          api.get('/tasks/my-tasks'),
          api.get('/document-requests/my-requests')
        ]);
        
        let allActions = [];
        
        const tasks = tasksRes.data.data;
        tasks.forEach(t => {
          if (t.status === 'OVERDUE' || (t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED')) {
            allActions.push({ id: `task-${t._id}`, type: 'Task', title: t.title, priority: t.priority, date: t.dueDate, caseId: t.caseId, status: 'Overdue' });
          } else if (t.dueDate && (new Date(t.dueDate) - new Date()) / (1000 * 60 * 60 * 24) < 3 && t.status !== 'COMPLETED') {
            allActions.push({ id: `task-${t._id}`, type: 'Task', title: t.title, priority: t.priority, date: t.dueDate, caseId: t.caseId, status: 'Due Soon' });
          }
        });

        const reqs = reqsRes.data.data;
        reqs.forEach(r => {
          if (r.status === 'PENDING' || r.status === 'OVERDUE') {
            if (r.dueDate && new Date(r.dueDate) < new Date()) {
              allActions.push({ id: `req-${r._id}`, type: 'Document Request', title: r.documentType, priority: r.priority, date: r.dueDate, caseId: r.caseId, status: 'Overdue' });
            } else {
              allActions.push({ id: `req-${r._id}`, type: 'Document Request', title: r.documentType, priority: r.priority, date: r.dueDate, caseId: r.caseId, status: 'Pending' });
            }
          }
        });

        // Sort by date (oldest/overdue first)
        allActions.sort((a, b) => new Date(a.date) - new Date(b.date));
        
        // Add mock data if empty for demonstration purposes
        if (allActions.length === 0) {
          allActions = [
            { 
              id: 'mock-action-1', 
              type: 'Document Request', 
              title: 'Upload Aadhar Card', 
              priority: 'High', 
              date: new Date(Date.now() - 86400000).toISOString(), // Yesterday
              caseId: { _id: 'mock1', title: 'Deficiency in Service - Wrong Product Delivery' }, 
              status: 'Overdue' 
            },
            { 
              id: 'mock-action-2', 
              type: 'Task', 
              title: 'Sign Vakalatnama Form', 
              priority: 'Medium', 
              date: new Date(Date.now() + (86400000 * 2)).toISOString(), // In 2 days
              caseId: { _id: 'mock2', title: 'Property Dispute - Partition Suit' }, 
              status: 'Due Soon' 
            }
          ];
        }

        setActions(allActions);
      } catch (error) {
        console.error('Failed to fetch action center data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchActions();
  }, []);

  if (loading) return <Card title="Needs My Attention"><div className="text-center p-4"><Loader /></div></Card>;

  return (
    <Card title="Needs My Attention" className="mb-4 border-warning shadow-sm">
      {actions.length === 0 ? (
        <EmptyState 
          title="You're all caught up!" 
          description="There are no pending tasks or document requests that need your immediate attention." 
        />
      ) : (
        <div className="list-group list-group-flush">
          {actions.map(action => (
            <div key={action.id} className="list-group-item d-flex justify-content-between align-items-center py-3">
              <div>
                <h6 className="mb-1 text-dark">
                  <Badge variant={action.type === 'Task' ? 'primary' : 'info'} className="me-2">{action.type}</Badge>
                  {action.title}
                </h6>
                <div className="text-muted small d-flex gap-3">
                  <span>Case: {action.caseId?.title || 'Unknown Matter'}</span>
                  <span className={action.status === 'Overdue' ? 'text-danger fw-bold' : ''}>
                    {action.status}: {action.date ? new Date(action.date).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
              <a href={`/citizen/cases/${action.caseId?._id}`} className="btn btn-sm btn-outline-primary rounded-pill">
                Resolve
              </a>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default ActionCenter;
