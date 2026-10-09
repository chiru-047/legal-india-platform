import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import MatterNotes from '../components/MatterNotes';
import HearingUpdates from '../components/HearingUpdates';
import MatterTimeline from '../components/MatterTimeline';
import LawyerDocumentsList from '../components/LawyerDocumentsList';
import ChatBox from '../components/ChatBox';
import { useNotification } from '../context/NotificationContext';

const ClientDetail = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('matters'); // 'matters', 'timeline'
  const [selectedMatter, setSelectedMatter] = useState(null);

  const { notifyError } = useNotification();

  useEffect(() => {
    const fetchClientData = async () => {
      try {
        const res = await api.get(`/lawyer/clients/${id}`);
        setData(res.data);
        if (res.data?.assignedMatters?.length > 0) {
          setSelectedMatter(res.data.assignedMatters[0]);
        }
      } catch (error) {
        notifyError('Failed to load client details');
      } finally {
        setLoading(false);
      }
    };
    fetchClientData();
  }, [id, notifyError]);

  if (loading) return <Loader fullScreen />;
  if (!data || !data.client) return <EmptyState title="Client Not Found" description="This client doesn't exist or is not assigned to you." />;

  const { client, assignedMatters } = data;

  return (
    <div>
      <div className="mb-4">
        <Link to="/lawyer/clients" className="text-decoration-none text-muted mb-2 d-inline-block">
          &larr; Back to Directory
        </Link>
        <PageHeader title={client.fullName} subtitle={`Client Workspace | ${client.city || 'Unknown Location'}`} />
      </div>

      <div className="row g-4">
        {/* Left Column: Client Info & Matter List */}
        <div className="col-12 col-lg-3">
          <div className="position-sticky" style={{ top: '90px' }}>
            <Card title="Client Details" className="mb-4 shadow-sm border-0">
              <ul className="list-group list-group-flush">
                <li className="list-group-item px-0"><strong>Email:</strong> {client.email}</li>
                <li className="list-group-item px-0"><strong>Phone:</strong> {client.phone || 'N/A'}</li>
                <li className="list-group-item px-0"><strong>City:</strong> {client.city || 'N/A'}</li>
              </ul>
            </Card>

            <Card title="Assigned Matters" className="shadow-sm border-0">
              <div className="list-group list-group-flush">
                {assignedMatters.map(matter => (
                  <button
                    key={matter._id}
                    onClick={() => setSelectedMatter(matter)}
                    className={`list-group-item list-group-item-action px-2 py-3 border-0 rounded mb-2 ${selectedMatter?._id === matter._id ? 'bg-primary text-white shadow' : 'bg-light'}`}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong className="text-truncate">{matter.title}</strong>
                    </div>
                    <small className={selectedMatter?._id === matter._id ? 'text-light' : 'text-muted'}>
                      {matter.caseType}
                    </small>
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Right Column: Active Matter Workspace */}
        <div className="col-12 col-lg-9">
          {selectedMatter ? (
            <div className="bg-white p-4 rounded shadow-sm border h-100">
              <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                <div>
                  <h3 className="mb-1">{selectedMatter.title}</h3>
                  <div className="d-flex gap-2">
                    <Badge variant="primary">{selectedMatter.caseType}</Badge>
                    <Badge variant={selectedMatter.status === 'Open' ? 'success' : 'secondary'}>{selectedMatter.status}</Badge>
                  </div>
                </div>
              </div>

              <ul className="nav nav-tabs mb-4">
                <li className="nav-item">
                  <button className={`nav-link ${activeTab === 'matters' ? 'active fw-bold' : ''}`} onClick={() => setActiveTab('matters')}>
                    Workspace (Notes & Hearings)
                  </button>
                </li>
                <li className="nav-item">
                  <button className={`nav-link ${activeTab === 'timeline' ? 'active fw-bold' : ''}`} onClick={() => setActiveTab('timeline')}>
                    Full Timeline & Docs
                  </button>
                </li>
                <li className="nav-item">
                  <button className={`nav-link ${activeTab === 'chat' ? 'active fw-bold' : ''}`} onClick={() => setActiveTab('chat')}>
                    Client Chat
                  </button>
                </li>
              </ul>

              {activeTab === 'matters' && (
                <div className="row g-4">
                  <div className="col-12 col-md-6">
                    <HearingUpdates matterId={selectedMatter._id} />
                  </div>
                  <div className="col-12 col-md-6">
                    <MatterNotes matterId={selectedMatter._id} />
                  </div>
                </div>
              )}

              {activeTab === 'timeline' && (
                <div>
                   <p className="text-muted small mb-4">Timeline generated from citizen actions, AI insights, and your hearing updates.</p>
                   <MatterTimeline matter={selectedMatter} />
                   <div className="mt-5">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div>
                          <h5>Shared Documents</h5>
                          <p className="text-muted small mb-0">Access documents securely shared by the citizen for this matter.</p>
                        </div>
                      </div>
                      <LawyerDocumentsList matter={selectedMatter} />
                   </div>
                </div>
              )}

              {activeTab === 'chat' && (
                <div style={{ height: '600px' }}>
                  <ChatBox caseId={selectedMatter._id} isLawyer={true} />
                </div>
              )}
            </div>
          ) : (
            <EmptyState title="Select a Matter" description="Choose a matter from the left to open the workspace." />
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientDetail;
