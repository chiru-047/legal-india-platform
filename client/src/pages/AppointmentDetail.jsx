import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Loader from '../components/Loader';
import RescheduleModal from '../components/RescheduleModal';
import CitizenReviewModal from '../components/CitizenReviewModal';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const AppointmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notifySuccess, notifyError } = useNotification();
  
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Modals / forms state
  const [showReschedule, setShowReschedule] = useState(false);
  const [showAcceptForm, setShowAcceptForm] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [showCompleteForm, setShowCompleteForm] = useState(false);
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Form values
  const [confirmedDate, setConfirmedDate] = useState('');
  const [confirmedTime, setConfirmedTime] = useState('');
  const [notes, setNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [summary, setSummary] = useState('');

  const fetchAppointment = async () => {
    try {
      const res = await api.get(`/appointments/${id}`);
      setAppointment(res.data);
      // Pre-fill accept form with requested date/time
      setConfirmedDate(res.data.preferredDate.split('T')[0]);
      setConfirmedTime(res.data.preferredTime);
    } catch (err) {
      notifyError('Failed to load appointment details');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointment();
  }, [id]);

  const handleAction = async (action, payload = {}) => {
    try {
      await api.put(`/appointments/${id}/${action}`, payload);
      notifySuccess(`Appointment ${action}ed successfully`);
      // Hide all forms
      setShowAcceptForm(false); setShowRejectForm(false); setShowCompleteForm(false); setShowCancelForm(false);
      fetchAppointment();
    } catch (err) {
      notifyError(`Failed to ${action} appointment`);
    }
  };

  if (loading) return <Loader fullScreen />;
  if (!appointment) return null;

  const isLawyer = user.role === 'lawyer';
  const person = isLawyer ? appointment.citizenId : appointment.lawyerId;

  return (
    <div className="max-w-800 mx-auto">
      <div className="mb-4">
        <button onClick={() => navigate(-1)} className="btn btn-link text-decoration-none text-muted p-0 mb-2">
          &larr; Back
        </button>
        <PageHeader 
          title="Consultation Details" 
          subtitle={isLawyer ? `Requested by ${person?.fullName}` : `With Advocate ${person?.fullName}`} 
        />
      </div>

      <Card className="shadow-sm border-0 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
          <h4 className="mb-0">Status: <Badge variant={appointment.status === 'Completed' ? 'success' : appointment.status === 'Accepted' ? 'primary' : appointment.status === 'Pending' ? 'warning' : 'danger'}>{appointment.status}</Badge></h4>
          <span className="text-muted small">Requested on {new Date(appointment.createdAt).toLocaleDateString()}</span>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-12 col-md-6">
            <h6 className="fw-bold text-muted text-uppercase small mb-3">Meeting Information</h6>
            <p className="mb-1"><strong>Type:</strong> {appointment.appointmentType}</p>
            <p className="mb-1"><strong>Mode:</strong> {appointment.meetingMode}</p>
            <p className="mb-1">
              <strong>Date:</strong> {appointment.confirmedDate ? new Date(appointment.confirmedDate).toLocaleDateString() : new Date(appointment.preferredDate).toLocaleDateString()}
              {appointment.status === 'Pending' && ' (Requested)'}
            </p>
            <p className="mb-1">
              <strong>Time:</strong> {appointment.confirmedTime || appointment.preferredTime}
            </p>
          </div>
          
          <div className="col-12 col-md-6">
            <h6 className="fw-bold text-muted text-uppercase small mb-3">Context</h6>
            <p className="mb-1"><strong>Legal Matter:</strong> {appointment.legalMatterId?.title}</p>
            <p className="mb-1"><strong>Purpose:</strong> {appointment.purpose}</p>
          </div>
        </div>

        {appointment.notes && (
          <div className="bg-light p-3 rounded mb-4 border-start border-4 border-primary">
            <h6 className="fw-bold small mb-2">Lawyer Notes (Before Meeting)</h6>
            <p className="mb-0 small">{appointment.notes}</p>
          </div>
        )}

        {appointment.rejectionReason && (
          <div className="bg-danger bg-opacity-10 p-3 rounded mb-4 border-start border-4 border-danger">
            <h6 className="fw-bold text-danger small mb-2">Reason for Rejection</h6>
            <p className="mb-0 small">{appointment.rejectionReason}</p>
          </div>
        )}

        {appointment.summary && (
          <div className="bg-success bg-opacity-10 p-3 rounded mb-4 border-start border-4 border-success">
            <h6 className="fw-bold text-success small mb-2">Post-Consultation Summary</h6>
            <p className="mb-0 small">{appointment.summary}</p>
          </div>
        )}

        <hr />

        {/* Actions Area */}
        <div className="d-flex flex-wrap gap-2 justify-content-end mt-4">
          
          {appointment.status === 'Pending' && isLawyer && !showAcceptForm && !showRejectForm && (
            <>
              <Button variant="success" onClick={() => setShowAcceptForm(true)}>Accept & Confirm</Button>
              <Button variant="danger" onClick={() => setShowRejectForm(true)}>Reject</Button>
            </>
          )}

          {(appointment.status === 'Pending' || appointment.status === 'Accepted') && !showCompleteForm && (
             <Button variant="outline-primary" onClick={() => setShowReschedule(true)}>Request Reschedule</Button>
          )}

          {!isLawyer && (appointment.status === 'Pending' || appointment.status === 'Accepted') && !showCancelForm && (
            <Button variant="outline-danger" onClick={() => setShowCancelForm(true)}>Cancel</Button>
          )}

          {!isLawyer && appointment.status === 'Completed' && (
            <Button variant="primary" onClick={() => setShowReviewModal(true)}>Write a Review</Button>
          )}

          {isLawyer && appointment.status === 'Accepted' && !showCompleteForm && (
             <Button variant="success" onClick={() => setShowCompleteForm(true)}>Mark as Completed</Button>
          )}
        </div>

        {/* Lawyer Accept Form */}
        {showAcceptForm && (
          <div className="mt-4 bg-light p-4 rounded border">
            <h5 className="mb-3">Confirm Appointment</h5>
            <div className="row g-3 mb-3">
               <div className="col-6">
                 <label className="form-label small">Confirm Date</label>
                 <input type="date" className="form-control" value={confirmedDate} onChange={e => setConfirmedDate(e.target.value)} required />
               </div>
               <div className="col-6">
                 <label className="form-label small">Confirm Time</label>
                 <input type="time" className="form-control" value={confirmedTime} onChange={e => setConfirmedTime(e.target.value)} required />
               </div>
            </div>
            <div className="mb-3">
              <label className="form-label small">Instructions/Meeting Link (Visible to Citizen)</label>
              <textarea className="form-control" rows="2" value={notes} onChange={e => setNotes(e.target.value)}></textarea>
            </div>
            <div className="d-flex gap-2">
              <Button onClick={() => handleAction('accept', { confirmedDate, confirmedTime, notes })}>Confirm & Accept</Button>
              <Button variant="secondary" onClick={() => setShowAcceptForm(false)}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Lawyer Reject Form */}
        {showRejectForm && (
          <div className="mt-4 bg-light p-4 rounded border border-danger">
            <h5 className="mb-3 text-danger">Reject Request</h5>
            <div className="mb-3">
              <label className="form-label small">Reason (Visible to Citizen)</label>
              <textarea className="form-control" rows="2" value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} required></textarea>
            </div>
            <div className="d-flex gap-2">
              <Button variant="danger" onClick={() => handleAction('reject', { rejectionReason })}>Confirm Rejection</Button>
              <Button variant="secondary" onClick={() => setShowRejectForm(false)}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Lawyer Complete Form */}
        {showCompleteForm && (
          <div className="mt-4 bg-light p-4 rounded border border-success">
            <h5 className="mb-3 text-success">Complete Consultation</h5>
            <div className="mb-3">
              <label className="form-label small">Consultation Summary & Next Steps (Visible to Citizen)</label>
              <textarea className="form-control" rows="4" value={summary} onChange={e => setSummary(e.target.value)} required></textarea>
            </div>
            <div className="d-flex gap-2">
              <Button variant="success" onClick={() => handleAction('complete', { summary })}>Finalize</Button>
              <Button variant="secondary" onClick={() => setShowCompleteForm(false)}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Citizen Cancel Form */}
        {showCancelForm && (
          <div className="mt-4 bg-light p-4 rounded border border-danger">
            <h5 className="mb-3 text-danger">Cancel Appointment</h5>
            <div className="mb-3">
              <label className="form-label small">Reason for Cancellation (Visible to Lawyer)</label>
              <textarea className="form-control" rows="2" value={cancelReason} onChange={e => setCancelReason(e.target.value)} required></textarea>
            </div>
            <div className="d-flex gap-2">
              <Button variant="danger" onClick={() => handleAction('cancel', { reason: cancelReason })}>Confirm Cancellation</Button>
              <Button variant="secondary" onClick={() => setShowCancelForm(false)}>Back</Button>
            </div>
          </div>
        )}

      </Card>

      {showReschedule && (
        <RescheduleModal 
          appointmentId={appointment._id} 
          role={user.role} 
          onClose={() => setShowReschedule(false)} 
          onSuccess={() => {
            setShowReschedule(false);
            fetchAppointment();
          }}
        />
      )}

      {showReviewModal && (
        <CitizenReviewModal 
          lawyerId={appointment.lawyerId._id}
          appointmentId={appointment._id}
          legalMatterId={appointment.legalMatterId._id}
          onClose={() => setShowReviewModal(false)}
          onSuccess={() => {
            setShowReviewModal(false);
          }}
        />
      )}
    </div>
  );
};

export default AppointmentDetail;
