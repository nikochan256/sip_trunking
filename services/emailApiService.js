const axios = require('axios');

class EmailApiService {
  constructor() {
    this.apiEndpoint = 'https://gifq-sender-smtp-gifq.vercel.app/emails/order-confirmation';
  }

  async sendOrderConfirmation(emailAddress = 'rathorenikhilsingh70@gmail.com') {
    try {
      console.log('📧 Sending order confirmation email to:', emailAddress);
      
      const response = await axios.post(
        this.apiEndpoint,
        {
          email: emailAddress,
          orderDetails: {
            productName: "sip_test"
          }
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000 // 10 second timeout
        }
      );

      console.log('✓ Email API response:', response.data);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('✗ Email API Error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data || error.message
      };
    }
  }
}

module.exports = new EmailApiService();