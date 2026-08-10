const axios = require('axios');
const fs = require('fs');

async function testAIChat() {
  try {
    // 1. Login
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'rahul@example.com',
      password: 'password123'
    });
    const token = loginRes.data.token;
    console.log('Login successful');

    // 2. Chat
    const chatRes = await axios.post('http://localhost:5000/api/ai/chat', {
      message: "Hello",
      sessionId: "test_session_123"
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('Chat response:', chatRes.data);
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

testAIChat();
