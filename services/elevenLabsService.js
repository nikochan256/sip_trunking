const axios = require('axios');
const config = require('../config');

class ElevenLabsService {
  constructor() {
    this.apiKey = config.elevenlabs.apiKey;
    this.voiceId = config.elevenlabs.voiceId;
    this.baseUrl = 'https://api.elevenlabs.io/v1';
  }

  async textToSpeech(text) {
    try {
      console.log('Converting text to speech with ElevenLabs:', text);
      
      const response = await axios.post(
        `${this.baseUrl}/text-to-speech/${this.voiceId}`,
        {
          text: text,
          model_id: 'eleven_turbo_v2', // ✅ FREE TIER MODEL (updated)
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75
          }
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json'
          },
          responseType: 'arraybuffer'
        }
      );

      console.log('✓ ElevenLabs audio generated:', response.data.byteLength, 'bytes');
      return Buffer.from(response.data);
    } catch (error) {
      // Better error logging
      if (error.response?.data) {
        const errorText = Buffer.isBuffer(error.response.data) 
          ? error.response.data.toString() 
          : error.response.data;
        console.error('ElevenLabs API Error:', errorText);
      } else {
        console.error('ElevenLabs API Error:', error.message);
      }
      throw new Error('Failed to convert text to speech');
    }
  }

  async streamTextToSpeech(text) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/text-to-speech/${this.voiceId}/stream`,
        {
          text: text,
          model_id: 'eleven_turbo_v2', // ✅ FREE TIER MODEL (updated)
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75
          }
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json'
          },
          responseType: 'stream'
        }
      );

      return response.data;
    } catch (error) {
      console.error('ElevenLabs Streaming Error:', error.response?.data || error.message);
      throw new Error('Failed to stream text to speech');
    }
  }

  // Test function
  async testConnection() {
    try {
      console.log('Testing ElevenLabs connection...');
      console.log('API Key:', this.apiKey ? `${this.apiKey.substring(0, 10)}...` : 'NOT SET');
      console.log('Voice ID:', this.voiceId || 'NOT SET');

      const testText = 'Hello, this is a test.';
      const audioBuffer = await this.textToSpeech(testText);
      
      console.log('✓ ElevenLabs connection successful!');
      console.log('✓ Audio generated:', audioBuffer.length, 'bytes');
      return true;
    } catch (error) {
      console.error('✗ ElevenLabs connection failed!');
      console.error('Error details:', error.message);
      return false;
    }
  }
}

const elevenLabsService = new ElevenLabsService();

// Auto-test on startup
elevenLabsService.testConnection().catch(err => {
  console.error('Failed to test ElevenLabs on startup:', err);
});

module.exports = elevenLabsService;