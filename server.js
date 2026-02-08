const express = require('express');
const config = require('./config');
const voiceRoutes = require('./routes/voice');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Routes
app.use('/voice', voiceRoutes);
// app.use('/test', testRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Twilio AI Voice Agent'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Twilio AI Voice Agent Server',
    endpoints: {
      health: '/health',
      voice: '/voice/*',
      test: {
        testAI: 'POST /test/test-ai',
        testConnection: 'GET /test/test-connection'
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: err.message 
  });
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📞 Twilio webhook URL: ${config.serverUrl}/voice/incoming`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
});

module.exports = app;