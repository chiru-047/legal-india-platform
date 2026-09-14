const dotenv = require('dotenv');
// Load env vars before requiring app which might depend on them
dotenv.config();

const app = require('./app');
const connectDB = require('./config/db');

// Connect to database
connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  
  // Start background engines
  const reminderEngine = require('./services/reminderEngine');
  reminderEngine.start();
});
