const dotenv = require('dotenv');
// Load env vars before requiring app which might depend on them
dotenv.config();

const app = require('./app');
const connectDB = require('./config/db');

// Connect to database
connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
