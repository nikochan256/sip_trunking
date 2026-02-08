const express = require('express');
const router = express.Router();
const geminiService = require('../services/geminiService');

// Test endpoint to check if Gemini AI is working
router.post('/test-ai', async (req, res) => {
  try {
    const { message, callSid } = req.body;
    
    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Message is required',
        example: {
          message: 'What is the capital of India?',
          callSid: 'test-123'
        }
      });
    }

    console.log('Testing AI with message:', message);
    
    const testCallSid = callSid || `test-${Date.now()}`;
    const aiResponse = await geminiService.generateResponse(message, testCallSid);
    
    res.json({
      success: true,
      input: message,
      output: aiResponse,
      callSid: testCallSid,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('AI Test Error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      details: error.toString()
    });
  }
});

// Test endpoint to check API key validity
router.get('/test-connection', async (req, res) => {
  try {
    const testCallSid = `connection-test-${Date.now()}`;
    const testResponse = await geminiService.generateResponse('say good morning nikochan dont say that how can i assist you say something different', testCallSid);
    
    res.json({
      success: true,
      message: 'Gemini API is working!',
      testResponse: testResponse,
      model: 'gemini-1.5-flash'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Gemini API connection failed',
      error: error.message,
      details: error.toString()
    });
  }
});

module.exports = router;