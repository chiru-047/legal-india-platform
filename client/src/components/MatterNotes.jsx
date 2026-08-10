import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Card from './Card';
import Button from './Button';
import Loader from './Loader';
import { useNotification } from '../context/NotificationContext';

const MatterNotes = ({ matterId }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState('Private');
  
  const { notifySuccess, notifyError } = useNotification();

  useEffect(() => {
    fetchNotes();
  }, [matterId]);

  const fetchNotes = async () => {
    try {
      const res = await api.get(`/lawyer/legal-matters/${matterId}/notes`);
      setNotes(res.data || []);
    } catch (err) {
      notifyError('Failed to fetch notes');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content) return;

    try {
      const res = await api.post(`/lawyer/legal-matters/${matterId}/notes`, { title, content, visibility });
      notifySuccess('Note created successfully');
      setNotes([res.data, ...notes]);
      setTitle('');
      setContent('');
      setVisibility('Private');
      setShowForm(false);
    } catch (err) {
      notifyError('Failed to create note');
    }
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm("Delete this note?")) return;
    try {
      await api.delete(`/lawyer/legal-matters/${matterId}/notes/${noteId}`);
      notifySuccess('Note deleted');
      setNotes(notes.filter(n => n._id !== noteId));
    } catch (err) {
      notifyError('Failed to delete note');
    }
  };

  return (
    <Card title="Lawyer Notes" className="h-100 border-warning">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-muted small">Manage private and shared notes for this matter.</span>
        <Button size="sm" variant="outline-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Note'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 bg-light p-3 rounded border">
          <div className="mb-2">
            <input 
              type="text" 
              className="form-control" 
              placeholder="Note Title" 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              required 
            />
          </div>
          <div className="mb-2">
            <textarea 
              className="form-control" 
              placeholder="Content..." 
              rows="3" 
              value={content} 
              onChange={e => setContent(e.target.value)} 
              required 
            ></textarea>
          </div>
          <div className="mb-3">
            <select className="form-select" value={visibility} onChange={e => setVisibility(e.target.value)}>
              <option value="Private">🔒 Private (Only me)</option>
              <option value="SharedWithCitizen">👁️ Shared with Citizen</option>
            </select>
          </div>
          <Button type="submit" size="sm">Save Note</Button>
        </form>
      )}

      {loading ? <Loader /> : notes.length === 0 ? (
        <p className="text-muted small fst-italic text-center py-3">No notes yet.</p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {notes.map(note => (
            <div key={note._id} className="border p-3 rounded">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <strong>{note.title}</strong>
                <div className="d-flex gap-2">
                  <span className={`badge ${note.visibility === 'Private' ? 'bg-secondary' : 'bg-info'}`}>
                    {note.visibility === 'Private' ? 'Private' : 'Shared'}
                  </span>
                  <button className="btn btn-sm btn-link text-danger p-0 m-0" onClick={() => handleDelete(note._id)}>Delete</button>
                </div>
              </div>
              <p className="small mb-1">{note.content}</p>
              <span className="text-muted" style={{fontSize: '0.75rem'}}>
                {new Date(note.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default MatterNotes;
