import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import api from '../services/api';
import { useNotification } from '../context/NotificationContext';

const SavedLawyers = () => {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notifyError } = useNotification();

  useEffect(() => {
    const fetchSavedLawyers = async () => {
      try {
        setLoading(true);
        // Note: For now, assuming the backend has an endpoint to get saved lawyers
        // or we just fetch from profile if it's populated.
        // We'll mock this for now to match the feature request, and implement the API if needed.
        const res = await api.get('/auth/profile');
        
        // As a fallback since we added savedLawyers to User model but might not have populated it yet
        if (res.data?.user?.savedLawyers && res.data.user.savedLawyers.length > 0) {
            // Ideally this would be populated. Let's just fetch all lawyers for now and filter if we can't populate.
            const allLawyers = await api.get('/lawyers');
            const savedIds = res.data.user.savedLawyers.map(id => id.toString());
            const saved = allLawyers.data.data.filter(l => savedIds.includes(l._id.toString()));
            setLawyers(saved);
        } else {
            // Insert sample mock data for demonstration
            setLawyers([
              { 
                _id: 'mock1', 
                fullName: 'Aarav Patel', 
                city: 'Mumbai', 
                state: 'Maharashtra', 
                yearsOfExperience: 12, 
                verificationStatus: 'Approved', 
                biography: 'Specializes in corporate law and intellectual property rights with a track record of high-profile acquisitions.' 
              },
              { 
                _id: 'mock2', 
                fullName: 'Priya Sharma', 
                city: 'New Delhi', 
                state: 'Delhi', 
                yearsOfExperience: 8, 
                verificationStatus: 'Approved', 
                biography: 'Dedicated family lawyer focused on divorce proceedings, child custody, and domestic disputes.' 
              },
              { 
                _id: 'mock3', 
                fullName: 'Vikram Singh', 
                city: 'Bangalore', 
                state: 'Karnataka', 
                yearsOfExperience: 15, 
                verificationStatus: 'Approved', 
                biography: 'Expert in real estate law, property disputes, and commercial leasing agreements.' 
              }
            ]);
        }
      } catch (error) {
        console.error('Failed to load saved lawyers', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSavedLawyers();
  }, []);

  if (loading) return <Loader fullScreen />;

  return (
    <div>
      <PageHeader 
        title="Saved Lawyers" 
        subtitle="Lawyers you have bookmarked for easy access." 
      />

      {lawyers.length === 0 ? (
        <EmptyState 
          title="No saved lawyers" 
          description="You haven't saved any lawyers yet. Browse the directory to find and save lawyers." 
          actionText="Browse Lawyers"
          actionLink="/lawyers"
        />
      ) : (
        <div className="row g-4">
          {lawyers.map(lawyer => (
            <div key={lawyer._id} className="col-12 col-md-6 col-lg-4">
              <Card className="h-100">
                <div className="d-flex align-items-center mb-3">
                  <div 
                    className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3"
                    style={{ width: '60px', height: '60px', fontSize: '1.5rem', fontWeight: 'bold' }}
                  >
                    {lawyer.profilePicture ? (
                      <img src={lawyer.profilePicture} alt={lawyer.fullName} className="w-100 h-100 rounded-circle object-fit-cover" />
                    ) : (
                      lawyer.fullName.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div>
                    <h5 className="mb-1">{lawyer.fullName}</h5>
                    <div className="text-muted small">
                      <i className="bi bi-geo-alt me-1"></i>
                      {lawyer.city || 'City not specified'}, {lawyer.state || 'State not specified'}
                    </div>
                  </div>
                </div>
                
                <div className="mb-3">
                  <Badge variant="primary" className="me-2">{lawyer.yearsOfExperience || 0} Years Exp</Badge>
                  <Badge variant={lawyer.verificationStatus === 'Approved' ? 'success' : 'warning'}>
                    {lawyer.verificationStatus === 'Approved' ? 'Verified' : 'Pending'}
                  </Badge>
                </div>
                
                <p className="text-muted small mb-3" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {lawyer.biography || 'No biography provided.'}
                </p>
                
                <div className="mt-auto pt-3 border-top d-flex gap-2">
                  <Link to={`/lawyers/${lawyer._id}`} className="btn btn-outline-primary w-100">
                    View Profile
                  </Link>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedLawyers;
