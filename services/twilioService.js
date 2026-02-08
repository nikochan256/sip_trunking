const twilio = require('twilio');
const config = require('../config');

class TwilioService {
  constructor() {
    this.client = twilio(config.twilio.accountSid, config.twilio.authToken);
    this.VoiceResponse = twilio.twiml.VoiceResponse;
  }

  createVoiceResponse() {
    return new this.VoiceResponse();
  }

  generateWelcomeResponse() {
    const twiml = this.createVoiceResponse();
    
    twiml.say({
      voice: 'Polly.Joanna'
    }, 'Hello! I am your AI assistant. How can I help you today?');
    
    // Gather speech input
    twiml.gather({
      input: 'speech',
      action: '/voice/process-speech',  // Fixed: added /api prefix
      speechTimeout: 'auto',
      speechModel: 'phone_call'
    });
    
    // If no input, redirect
    twiml.redirect('/voice/gather');  // Fixed: added /api prefix
    
    return twiml.toString();
  }

  generateSpeechGatherResponse() {
    const twiml = this.createVoiceResponse();
    
    const gather = twiml.gather({
      input: 'speech',
      action: '/voice/process-speech',  // Fixed: added /api prefix
      speechTimeout: 'auto',
      speechModel: 'phone_call'
    });
    
    gather.pause({ length: 1 });
    
    // If no input, say goodbye
    twiml.say({
      voice: 'Polly.Joanna'
    }, 'Thank you for calling. Goodbye!');
    
    twiml.hangup();
    
    return twiml.toString();
  }

  generateAudioResponse(audioUrl) {
    const twiml = this.createVoiceResponse();
    
    // Play the AI-generated audio from ElevenLabs
    twiml.play(audioUrl);
    
    // Gather next speech input
    twiml.gather({
      input: 'speech',
      action: '/voice/process-speech',  // Fixed: added /api prefix
      speechTimeout: 'auto',
      speechModel: 'phone_call'
    });
    
    // If no input after the gather, redirect to gather again
    twiml.redirect('/voice/gather');  // Fixed: added /api prefix
    
    return twiml.toString();
  }

  generateTextResponse(text) {
    const twiml = this.createVoiceResponse();
    
    // Say the text using Twilio's TTS
    twiml.say({
      voice: 'Polly.Joanna'
    }, text);
    
    // Gather next speech input
    twiml.gather({
      input: 'speech',
      action: '/voice/process-speech',  // Fixed: added /api prefix
      speechTimeout: 'auto',
      speechModel: 'phone_call'
    });
    
    // If no input, redirect to gather
    twiml.redirect('/voice/gather');  // Fixed: added /api prefix
    
    return twiml.toString();
  }

  generateErrorResponse() {
    const twiml = this.createVoiceResponse();
    
    twiml.say({
      voice: 'Polly.Joanna'
    }, 'I apologize, but I encountered an error. Please try again.');
    
    twiml.redirect('/voice/gather');  // Fixed: added /api prefix
    
    return twiml.toString();
  }
}

module.exports = new TwilioService();