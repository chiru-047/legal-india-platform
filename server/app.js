const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const lawyerRoutes = require('./routes/lawyerRoutes');
const caseRoutes = require('./routes/caseRoutes');
const documentRoutes = require('./routes/documentRoutes');
const aiRoutes = require('./routes/aiRoutes');
const aiMatterRoutes = require('./routes/aiMatterRoutes');
const courtOrderRoutes = require('./routes/courtOrderRoutes');
const legalGuidanceRoutes = require('./routes/legalGuidanceRoutes');
const lawyerWorkspaceRoutes = require('./routes/lawyerWorkspaceRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminRoutes = require('./routes/adminRoutes');
const intelligenceRoutes = require('./routes/intelligenceRoutes');
const secureDocumentRoutes = require('./routes/secureDocumentRoutes');
const hearingRoutes = require('./routes/hearingRoutes');
const calendarRoutes = require('./routes/calendarRoutes');
const searchRoutes = require('./routes/searchRoutes');
const taskRoutes = require('./routes/taskRoutes');
const documentRequestRoutes = require('./routes/documentRequestRoutes');
const chatRoutes = require('./routes/chatRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: false, // allow serving static images
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors()); // Allow cross-origin requests

// Data sanitization against NoSQL query injection
// app.use(mongoSanitize()); // Disabled: Incompatible with Express 5 getter for req.query

// Data sanitization against XSS
// app.use(xss()); // Disabled: Incompatible with Express 5 getter for req.query

// Rate Limiting (100 requests per 15 mins)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 2000, 
  message: 'Too many requests from this IP, please try again in an hour!'
});
app.use('/api', limiter);

app.use(morgan('dev'));

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/lawyers', lawyerRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/legal-matters', aiMatterRoutes);
app.use('/api/court-orders', courtOrderRoutes);
app.use('/api/legal-guidance', legalGuidanceRoutes);
app.use('/api/lawyer', lawyerWorkspaceRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/reviews', reviewRoutes);
const notificationRoutes = require('./routes/notificationRoutes');

app.use('/api/admin', adminRoutes);
app.use('/api/intelligence', intelligenceRoutes);
app.use('/api/secure-documents', secureDocumentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/hearings', hearingRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/document-requests', documentRequestRoutes);
app.use('/api/chat', chatRoutes);

// Base route for testing
app.get('/', (req, res) => {
  res.send('Legal India API is running...');
});
// Centralized error handler
app.use(errorHandler);

module.exports = app;
