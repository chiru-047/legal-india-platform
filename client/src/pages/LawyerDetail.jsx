import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import AppointmentModal from '../components/AppointmentModal';
import LawyerReviews from '../components/LawyerReviews';
import { useAuth } from '../context/AuthContext';

const LawyerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchLawyer = async () => {
      try {
        if (id === 'mock1') {
          setLawyer({ _id: 'mock1', fullName: 'Aarav Patel', email: 'aarav.patel@example.com', phone: '+919876543210', specialization: ['Corporate Law', 'Intellectual Property'], experience: 12, city: 'Mumbai', state: 'Maharashtra', verificationStatus: 'Approved', biography: 'Specializes in corporate law and intellectual property rights with a track record of high-profile acquisitions.', areasOfPractice: ['Corporate Law', 'Intellectual Property'] });
          return;
        }
        if (id === 'mock2') {
          setLawyer({ _id: 'mock2', fullName: 'Priya Sharma', email: 'priya.sharma@example.com', phone: '+919876543211', specialization: ['Family Law', 'Divorce'], experience: 8, city: 'New Delhi', state: 'Delhi', verificationStatus: 'Approved', biography: 'Dedicated family lawyer focused on divorce proceedings, child custody, and domestic disputes.', areasOfPractice: ['Family Law', 'Divorce'] });
          return;
        }
        if (id === 'mock3') {
          setLawyer({ _id: 'mock3', fullName: 'Vikram Singh', email: 'vikram.singh@example.com', phone: '+919876543212', specialization: ['Real Estate Law', 'Commercial Contracts'], experience: 15, city: 'Bangalore', state: 'Karnataka', verificationStatus: 'Approved', biography: 'Expert in real estate law, property disputes, and commercial leasing agreements.', areasOfPractice: ['Real Estate Law', 'Commercial Contracts'] });
          return;
        }
        const res = await api.get(`/lawyers/${id}`);
        setLawyer(res.data);
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchLawyer();
  }, [id]);

  if (loading) return <Loader fullScreen />;
  if (error || !lawyer) return <EmptyState title="Lawyer not found" description="The profile you are looking for does not exist or is not public." />;

  return (
    <div className="container py-4" style={{ maxWidth: '900px' }}>
      <button 
        onClick={() => navigate(-1)} 
        style={{ display: 'inline-block', marginBottom: '1rem', background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', padding: 0, fontWeight: 500 }}
      >
        &larr; Go Back
      </button>
      
      <Card className="mb-4">
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <div style={{ flexShrink: 0 }}>
             <Avatar 
                src={lawyer.profilePicture ? (import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000') + lawyer.profilePicture : null} 
                alt={lawyer.fullName} 
                size="lg" 
                style={{ width: '150px', height: '150px' }}
              />
          </div>
          <div style={{ flex: 1, minWidth: '250px' }}>
            <div className="d-flex align-items-center gap-3 mb-2">
              <h2 className="mb-0">{lawyer.fullName}</h2>
              {lawyer.verificationStatus === 'Approved' && (
                <Badge variant="success" className="d-flex align-items-center gap-1">
                  <i className="bi bi-patch-check-fill"></i> Verified Advocate
                </Badge>
              )}
            </div>
            <p className="text-muted lead mb-4">
              {lawyer.practiceAreas?.join(', ')}
            </p>
            
            <p className="text-muted" style={{ fontSize: '1.125rem' }}>
              {lawyer.yearsOfExperience} Years Experience • {lawyer.city}, {lawyer.state}
            </p>
            
            <div className="mt-3">
              <strong className="d-block mb-2">Practice Areas</strong>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {lawyer.practiceAreas?.map(area => (
                  <Badge key={area} variant="info">{area}</Badge>
                ))}
              </div>
            </div>
            
            <div className="mt-4">
              <h5 className="fw-bold mb-3 border-bottom pb-2">Consultation Info</h5>
              <p className="mb-2"><strong>Fee:</strong> ₹{lawyer.consultationFee || 'TBD'}</p>
              <p className="mb-0"><strong>Location:</strong> {lawyer.city}{lawyer.state ? `, ${lawyer.state}` : ''}</p>
            </div>
            
            {(!user || user.role === 'citizen') && (
              <button className="btn btn-primary mt-4 btn-lg" onClick={() => {
                if (!user) {
                  window.location.href = '/login';
                } else {
                  setShowAppointmentModal(true);
                }
              }}>
                {user ? 'Book Consultation' : 'Login to Book Consultation'}
              </button>
            )}
          </div>
        </div>
      </Card>

      <div className="row g-4">
        <div className="col-12 col-md-8">
          <Card title="Biography" className="mb-4">
            <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{lawyer.biography || 'No biography provided.'}</p>
          </Card>
          
          <Card title="Education & Qualifications" className="mb-4">
            <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{lawyer.education || 'No education details provided.'}</p>
          </Card>
        </div>
        
        <div className="col-12 col-md-4">
          <Card title="Contact & Availability" className="mb-4">
            <p><strong>Status:</strong> {lawyer.availabilityStatus ? <span className="text-success">Accepting new clients</span> : <span className="text-danger">Currently unavailable</span>}</p>
            <p><strong>Office Address:</strong><br/>{lawyer.officeAddress}</p>
            <p><strong>Bar Council Number:</strong><br/>{lawyer.barCouncilNumber}</p>
          </Card>
        </div>
      </div>

      <Card className="shadow-sm border-0 mt-4">
        <LawyerReviews lawyerId={lawyer._id} />
      </Card>

      {showAppointmentModal && (
        <AppointmentModal 
          lawyer={lawyer} 
          onClose={() => setShowAppointmentModal(false)} 
        />
      )}
    </div>
  );
};

export default LawyerDetail;
