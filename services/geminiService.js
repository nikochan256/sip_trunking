const OpenAI = require('openai');
const config = require('../config');

class ChatGPTService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: config.openai.apiKey
    });
    this.conversationHistory = new Map();
  }

  async generateResponse(text, callSid) {
    try {
      // Get or create conversation history for this call
      if (!this.conversationHistory.has(callSid)) {
        this.conversationHistory.set(callSid, [
          {
            role: 'system',
            content: `You are a helpful AI assistant speaking on a phone call. Keep responses concise and natural for voice conversation.

IMPORTANT EMAIL HANDLING:
When a user asks to send an email or provides an email address, you must respond ONLY with a JSON object in this exact format:
{"action": "send_email", "email": "user@example.com"}

Do NOT add any other text. Just the JSON object.

For all other conversations, respond normally in plain text.`
          }
        ]);
      }

      const messages = this.conversationHistory.get(callSid);
      
      // Add user message
      messages.push({
        role: 'user',
        content: text
      });

      // Call ChatGPT API
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: messages,
        temperature: 0.7,
        max_tokens: 150
      });

      const responseText = completion.choices[0].message.content;

      // Store assistant response in history
      messages.push({
        role: 'assistant',
        content: responseText
      });

      // Keep only last 10 messages (5 exchanges) plus system message
      if (messages.length > 11) {
        messages.splice(1, messages.length - 11);
      }

      console.log('ChatGPT Response:', responseText);
      return responseText;
    } catch (error) {
      console.error('ChatGPT API Error:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  // Extract email from ChatGPT response
  parseEmailAction(response) {
    try {
      // Remove markdown code blocks if present
      let cleanResponse = response.trim();
      cleanResponse = cleanResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      
      // Try to parse as JSON
      const parsed = JSON.parse(cleanResponse);
      
      if (parsed.action === 'send_email' && parsed.email) {
        // Validate email format
        const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$/;
        if (emailRegex.test(parsed.email)) {
          return {
            isEmailAction: true,
            email: parsed.email
          };
        }
      }
    } catch (e) {
      // If not JSON, try to extract email using regex
      const emailMatch = response.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
      const sendEmailKeywords = /send.*email|email.*to|mail.*to|send.*to/i;
      
      if (emailMatch && sendEmailKeywords.test(response)) {
        return {
          isEmailAction: true,
          email: emailMatch[0]
        };
      }
    }
    
    return {
      isEmailAction: false
    };
  }

  clearHistory(callSid) {
    this.conversationHistory.delete(callSid);
  }
}

module.exports = new ChatGPTService();