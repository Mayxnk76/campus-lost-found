const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const reportRoutes = require('./routes/reportRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
let mongooseConnectionError = null;

// Middleware
app.use(cors()); // Allow requests from the React frontend
app.use(express.json()); // Parse incoming JSON request bodies

// Simple home route to check if the server is running
app.get('/', (req, res) => {
  res.json({ message: 'Campus Lost & Found API is running!' });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    mongoError: mongooseConnectionError
      ? {
          name: mongooseConnectionError.name,
          code: mongooseConnectionError.code,
          message: mongooseConnectionError.message,
        }
      : null,
  });
});

// API routes for reports
app.use('/api/reports', reportRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

// Connect to MongoDB and then start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

if (!MONGO_URI) {
  console.error('Error: MONGO_URI is missing in your environment.');
} else {
  mongoose
    .connect(MONGO_URI, {
      serverSelectionTimeoutMS: 30000,
    })
    .then(() => {
      console.log('Connected to MongoDB successfully!');
    })
    .catch((error) => {
      mongooseConnectionError = error;
      console.error('MongoDB connection error:', {
        name: error.name,
        code: error.code,
        message: error.message,
      });
    });
}
