import React from 'react';
import Card from './Card';
import Badge from './Badge';
import Button from './Button';

const CourtOrderViewer = ({ order, onDelete, onDownload }) => {
  if (!order) return null;

  return (
    <div className="court-order-viewer mt-4 border-top pt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="mb-1 text-primary">{order.originalFileName}</h4>
          <span className="text-muted small">
            Uploaded on {new Date(order.uploadDate).toLocaleDateString()}
          </span>
        </div>
        <div className="d-flex gap-2">
          {onDownload && (
            <Button size="sm" variant="outline-primary" onClick={() => onDownload(order._id)}>
              📄 Download Summary PDF
            </Button>
          )}
          {onDelete && (
            <Button size="sm" variant="danger" onClick={() => onDelete(order._id)}>
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* Hearing Summary */}
      <Card title="Today's Hearing Summary" className="mb-4 bg-light border-0 shadow-sm">
        <p className="mb-0 fs-5">{order.aiSummary?.hearingSummary || 'No summary available.'}</p>
      </Card>

      <div className="row g-4">
        {/* What Happened & Directions */}
        <div className="col-12 col-md-6">
          <Card title="What Happened Today?" className="h-100">
            {order.aiSummary?.whatHappened && order.aiSummary.whatHappened.length > 0 ? (
              <ul className="list-group list-group-flush">
                {order.aiSummary.whatHappened.map((item, idx) => (
                  <li key={idx} className="list-group-item bg-transparent px-0">
                    ✅ {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">Not specified.</p>
            )}
          </Card>
        </div>

        <div className="col-12 col-md-6">
          <Card title="Important Court Directions" className="h-100 border-primary">
            {order.aiSummary?.courtDirections && order.aiSummary.courtDirections.length > 0 ? (
              <ul className="list-group list-group-flush">
                {order.aiSummary.courtDirections.map((dir, idx) => (
                  <li key={idx} className="list-group-item bg-transparent px-0 fw-medium">
                    ⚡ {dir}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">No specific directions found.</p>
            )}
          </Card>
        </div>
        
        {/* Terminology & Important Dates */}
        <div className="col-12 col-md-8">
          <Card title="Court Terminology Explained" className="h-100">
            {order.courtTerminology && order.courtTerminology.length > 0 ? (
              <div className="accordion" id="termAccordion">
                {order.courtTerminology.map((termObj, idx) => (
                  <div className="accordion-item" key={idx}>
                    <h2 className="accordion-header">
                      <button className="accordion-button collapsed fw-bold" type="button" data-bs-toggle="collapse" data-bs-target={`#collapse${idx}`}>
                        {termObj.term}
                      </button>
                    </h2>
                    <div id={`collapse${idx}`} className="accordion-collapse collapse" data-bs-parent="#termAccordion">
                      <div className="accordion-body">
                        {termObj.explanation}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted">No complex terms detected.</p>
            )}
          </Card>
        </div>

        <div className="col-12 col-md-4">
          <Card title="Important Dates" className="h-100 bg-light">
            {order.importantDates && order.importantDates.length > 0 ? (
              <ul className="list-unstyled mb-0">
                {order.importantDates.map((d, idx) => (
                  <li key={idx} className="mb-3 border-bottom pb-2">
                    <span className="d-block text-muted small text-uppercase">{d.label}</span>
                    <strong className="fs-5 text-primary">{d.dateValue}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">No dates mentioned.</p>
            )}
          </Card>
        </div>

        {/* Questions to ask lawyer */}
        <div className="col-12">
          <Card title="Questions To Ask Your Lawyer" className="bg-primary text-white">
            {order.suggestedQuestions && order.suggestedQuestions.length > 0 ? (
              <ol className="mb-0 fs-5">
                {order.suggestedQuestions.map((q, idx) => (
                  <li key={idx} className="mb-2">{q}</li>
                ))}
              </ol>
            ) : (
              <p>No questions generated.</p>
            )}
          </Card>
        </div>
      </div>

      <div className="alert alert-warning mt-4 text-center border-0 small">
        <i className="me-2">⚠️</i>
        {order.aiConfidenceNote}
      </div>
    </div>
  );
};

export default CourtOrderViewer;
