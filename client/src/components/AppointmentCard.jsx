import React from 'react';
import Badge from './Badge';

const AppointmentCard = ({ appointment, role, onClick }) => {
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'warning';
      case 'Accepted': return 'primary';
      case 'Completed': return 'success';
      case 'Rejected': 
      case 'Cancelled': return 'danger';
      default: return 'secondary';
    }
  };

  const isLawyer = role === 'lawyer';
  const personName = isLawyer ? appointment.citizenId?.fullName : appointment.lawyerId?.fullName;

  return (
    <div 
      className="card border-0 shadow-sm h-100 cursor-pointer hover-lift" 
      onClick={() => onClick && onClick(appointment)}
      style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
    >
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <Badge variant={getStatusColor(appointment.status)}>{appointment.status}</Badge>
          <span className="text-muted small">
            {new Date(appointment.createdAt).toLocaleDateString()}
          </span>
        </div>
        
        <h5 className="card-title mb-1 text-truncate" title={personName}>
          {isLawyer ? 'Client: ' : 'Advocate: '} {personName}
        </h5>
        
        <div className="text-muted small mb-3 text-truncate" title={appointment.legalMatterId?.title}>
          Matter: {appointment.legalMatterId?.title}
        </div>

        <div className="bg-light p-2 rounded small mb-3">
          <div className="mb-1">
            <strong>Date:</strong> {appointment.confirmedDate ? new Date(appointment.confirmedDate).toLocaleDateString() : new Date(appointment.preferredDate).toLocaleDateString()}
          </div>
          <div className="mb-1">
            <strong>Time:</strong> {appointment.confirmedTime || appointment.preferredTime}
          </div>
          <div>
            <strong>Mode:</strong> {appointment.meetingMode} ({appointment.appointmentType})
          </div>
        </div>
        
        {isLawyer && appointment.status === 'Pending' && (
          <div className="d-flex gap-2 mt-auto" onClick={(e) => e.stopPropagation()}>
             <button 
               className="btn btn-sm btn-outline-success flex-grow-1 fw-bold"
               onClick={() => onClick && onClick(appointment, 'Accept')}
             >
               Accept
             </button>
             <button 
               className="btn btn-sm btn-outline-danger flex-grow-1 fw-bold"
               onClick={() => onClick && onClick(appointment, 'Reject')}
             >
               Reject
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentCard;
