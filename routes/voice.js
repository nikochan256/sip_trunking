const express = require('express');
const router = express.Router();
const twilioService = require('../services/twilioService');
const chatGPTService = require('../services/chatGPTService');
const elevenLabsService = require('../services/elevenLabsService');
const emailApiService = require('../services/emailApiService');
const fs = require('fs');
const path = require('path');

// Store audio files temporarily
const audioDir = path.join(__dirname, '../temp-audio');
if (!fs.existsSync(audioDir)) {
  fs.mkdirSync(audioDir, { recursive: true });
}

// Incoming call webhook
router.post('/incoming', (req, res) => {
  console.log('Incoming call received:', req.body);
  
  const twiml = twilioService.generateWelcomeResponse();
  
  res.type('text/xml');
  res.send(twiml);
});

// Process speech input
router.post('/process-speech', async (req, res) => {
  try {
    const speechResult = req.body.SpeechResult;
    const callSid = req.body.CallSid;
    
    console.log('Speech received:', speechResult);
    console.log('Call SID:', callSid);

    if (!speechResult) {
      const twiml = twilioService.generateSpeechGatherResponse();
      res.type('text/xml');
      return res.send(twiml);
    }

    // Get AI response from ChatGPT
    const aiResponse = await chatGPTService.generateResponse(speechResult, callSid);
    console.log('AI Response:', aiResponse);
    
    // Check if user is asking to send email
    const emailKeywords = /send.*email|email.*me|send.*confirmation|order.*confirmation/i;
    const shouldSendEmail = emailKeywords.test(speechResult);
    
    let finalMessage = aiResponse;
    
    // If email request detected, call the API with hardcoded email
    if (shouldSendEmail) {
      const hardcodedEmail = 'rathorenikhilsingh70@gmail.com';
      console.log('📧 Email request detected, sending to:', hardcodedEmail);
      
      // Call your email API
      const apiResult = await emailApiService.sendOrderConfirmation(hardcodedEmail);
      
      if (apiResult.success) {
        finalMessage = `Great! I've sent the order confirmation email to your registered address. You should receive it shortly.`;
        console.log('✓ Email sent successfully to:', hardcodedEmail);
      } else {
        finalMessage = `I'm sorry, I couldn't send the email at the moment. Please try again later or contact support.`;
        console.log('✗ Email sending failed');
      }
    }
    
    // Use ElevenLabs for text-to-speech
    const audioBuffer = await elevenLabsService.textToSpeech(finalMessage);
    const audioFilename = `${callSid}-${Date.now()}.mp3`;
    const audioPath = path.join(audioDir, audioFilename);
    
    // Save audio file
    fs.writeFileSync(audioPath, audioBuffer);
    console.log('Audio file saved:', audioFilename);
    
    // Generate audio URL
    const audioUrl = `${process.env.SERVER_URL}/voice/audio/${audioFilename}`;
    const twiml = twilioService.generateAudioResponse(audioUrl);
    
    res.type('text/xml');
    res.send(twiml);
    
    // Clean up audio file after 5 minutes
    setTimeout(() => {
      if (fs.existsSync(audioPath)) {
        fs.unlinkSync(audioPath);
        console.log('Audio file deleted:', audioFilename);
      }
    }, 5 * 60 * 1000);

  } catch (error) {
    console.error('Error processing speech:', error);
    
    const twiml = twilioService.generateErrorResponse();
    res.type('text/xml');
    res.send(twiml);
  }
});

// Gather speech (continue conversation)
router.post('/gather', (req, res) => {
  const twiml = twilioService.generateSpeechGatherResponse();
  
  res.type('text/xml');
  res.send(twiml);
});

// Call status callback
router.post('/status', (req, res) => {
  const callSid = req.body.CallSid;
  const callStatus = req.body.CallStatus;
  
  console.log(`Call ${callSid} status: ${callStatus}`);
  
  // Clean up conversation history when call ends
  if (callStatus === 'completed') {
    chatGPTService.clearHistory(callSid);
    
    // Clean up any remaining audio files for this call
    const files = fs.readdirSync(audioDir);
    files.forEach(file => {
      if (file.startsWith(callSid)) {
        const filepath = path.join(audioDir, file);
        fs.unlinkSync(filepath);
        console.log('Cleaned up audio file:', file);
      }
    });
  }
  
  res.sendStatus(200);
});

// Serve audio files
router.get('/audio/:filename', (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(audioDir, filename);
  
  if (fs.existsSync(filepath)) {
    res.set({
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'no-cache'
    });
    res.sendFile(filepath);
  } else {
    console.error('Audio file not found:', filename);
    res.status(404).send('Audio file not found');
  }
});

module.exports = router;