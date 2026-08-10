# API Endpoints
This document lists all backend API routes for Legal India.

## Authentication Routes (Phase 2)
- `POST /api/auth/register`: Register a new user (Citizen or Lawyer).
- `POST /api/auth/login`: Authenticate a user and return JWT.
- `POST /api/auth/logout`: Logout user (client-side token removal).
- `GET /api/auth/profile`: Get the authenticated user's profile.
- `PUT /api/auth/profile`: Update the authenticated user's profile (supports multipart/form-data for profile picture).
- `GET /api/auth/check-auth`: Verify token validity on page reload.

## Lawyer Workspace (Phase 9)
- `GET /api/lawyer/dashboard`: Fetch lawyer metrics (active matters, active clients).
- `GET /api/lawyer/clients`: Fetch a grouped list of all assigned clients.
- `GET /api/lawyer/clients/:id`: Fetch specific client details and their assigned matters.
- `GET /api/lawyer/legal-matters`: Fetch all legal matters assigned to the lawyer.
- `GET /api/lawyer/legal-matters/:id/notes`: Fetch all notes for a specific matter.
- `POST /api/lawyer/legal-matters/:id/notes`: Create a new private/shared note.
- `DELETE /api/lawyer/legal-matters/:id/notes/:noteId`: Delete a note.
- `GET /api/lawyer/legal-matters/:id/hearing-updates`: Fetch all hearing updates.
- `POST /api/lawyer/legal-matters/:id/hearing-updates`: Log a new hearing proceeding.
- `PUT /api/lawyer/profile`: Update professional profile (bio, fees, experience, practice areas).

## Appointments & Consultations (Phase 10)
- `POST /api/appointments`: Create a new consultation request (Citizen).
- `GET /api/appointments/citizen`: Get all citizen's appointments.
- `GET /api/appointments/lawyer`: Get all lawyer's appointments.
- `GET /api/appointments/:id`: Get detailed view of an appointment.
- `PUT /api/appointments/:id/accept`: Accept and confirm an appointment (Lawyer).
- `PUT /api/appointments/:id/reject`: Reject an appointment (Lawyer).
- `PUT /api/appointments/:id/reschedule`: Request a reschedule (Lawyer/Citizen).
- `PUT /api/appointments/:id/complete`: Complete an appointment and add summary (Lawyer).
- `PUT /api/appointments/:id/cancel`: Cancel a pending appointment (Citizen).

## Reviews & Moderation (Phase 11)
- `POST /api/reviews`: Create a new verified review (Citizen).
- `GET /api/reviews/lawyer/:id`: Fetch all public reviews for a specific lawyer.
- `PUT /api/reviews/:id`: Update an existing review (Citizen).
- `DELETE /api/reviews/:id`: Delete a review (Citizen).

## Admin Portal (Phase 11)
- `GET /api/admin/dashboard`: Fetch platform-wide analytics and charts.
- `GET /api/admin/lawyers`: Fetch lawyer roster with status filters.
- `PUT /api/admin/lawyers/:id/verify`: Approve, Reject, or Suspend a lawyer.
- `GET /api/admin/reviews`: Fetch all reviews for moderation.
- `PUT /api/admin/reviews/:id/moderate`: Hide or Restore a flagged review.
- `DELETE /api/admin/reviews/:id`: Hard-delete a spam review.

## Legal Matter Routes (Phase 4)
- `GET /api/court-orders/:id/download-summary`: Streams a generated PDF citizen-friendly summary of the court order.

## Smart Legal Guidance & Lawyer Recommendation (Phase 8)
- `POST /api/legal-guidance/:id/readiness`: Generates an AI Readiness Assessment for the specified legal matter.
- `POST /api/legal-guidance/:id/evidence-check`: Generates an AI Evidence Completeness Analysis.
- `POST /api/legal-guidance/:id/roadmap`: Generates an educational chronological Legal Roadmap.
- `POST /api/legal-guidance/:id/health-score`: Computes an out-of-100 Completeness Score for the legal matter.
- `GET /api/legal-guidance/:id/recommended-lawyers`: Queries the database for advocates whose profiles match the matter's requirements.

- `GET /api/lawyers`: Search and filter public verified lawyers (supports query params: `search`, `city`, `practiceArea`, `experience`, `fee`, `languages`, `sort`, `page`, `limit`).
- `GET /api/lawyers/search`: Alias for `/api/lawyers`.
- `GET /api/lawyers/filter`: Alias for `/api/lawyers`.
- `GET /api/lawyers/:id`: Get a public lawyer's detailed profile.
- `PUT /api/lawyers/profile`: Lawyer-only route to update/complete onboarding fields (requires Auth & Lawyer Role).

## Case Routes (Phase 4)
- `GET /api/cases`: Fetch citizen's cases (with pagination, filter, search).
- `GET /api/cases/:id`: Get a specific case's details.
- `POST /api/cases`: Create a new case.
- `PUT /api/cases/:id`: Update an existing case.
- `DELETE /api/cases/:id`: Delete a case and its associated documents.

## Document Routes (Phase 4)
- `GET /api/documents`: List uploaded documents for a citizen (with filters).
- `POST /api/documents`: Upload a new document (requires multipart/form-data for file upload).
- `DELETE /api/documents/:id`: Delete a document.

## AI Assistant Routes (Phase 5)
- `POST /api/ai/chat`: Send a message to the Gemini AI assistant (requires `message`, `sessionId`).
- `GET /api/ai/history`: Retrieve a list of chat sessions or messages for a specific `sessionId`.
- `DELETE /api/ai/history`: Clear a chat session (requires `sessionId`).
- `POST /api/ai/explain-document`: Upload a PDF document for Gemini to extract text and summarize (requires `documentFile`).
