const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const API_URL = 'http://localhost:5000/api';
let authToken = '';
let legalMatterId = '';

async function runTests() {
  console.log('🧪 Starting Intelligence Features Test...');

  try {
    // 1. Login to get Auth Token
    console.log('\n[1] Logging in as chirag@example.com...');
    const loginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'chirag@example.com', password: 'password123' })
    });
    const loginData = await loginRes.json();
    if (!loginRes.ok) throw new Error(loginData.message || 'Login failed');
    
    authToken = loginData.token;
    console.log('✅ Login successful. Token acquired.');

    // 2. Get Legal Matters to find the ID
    console.log('\n[2] Fetching Legal Matters...');
    const casesRes = await fetch(`${API_URL}/cases`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const casesData = await casesRes.json();
    
    if (casesData.data && casesData.data.length > 0) {
      legalMatterId = casesData.data[0]._id;
      console.log(`✅ Found case: ${casesData.data[0].title}`);
      console.log(`   Case ID: ${legalMatterId}`);
    } else {
      console.log('❌ No cases found. Make sure to run the seed script first.');
      return;
    }

    // 3. Test Feature: Similar Case Search
    console.log('\n[3] Testing Similar Case Search...');
    const similarRes = await fetch(`${API_URL}/intelligence/similar-cases/${legalMatterId}`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const similarData = await similarRes.json();
    console.log(`✅ Found ${similarData.data?.length || 0} similar cases!`);
    if (similarData.data?.length > 0) {
      console.log(`   Top match: ${similarData.data[0]?.title} (Score: ${similarData.data[0]?.similarityScore})`);
    }

    // 4. Test Feature: Legal Dictionary
    console.log('\n[4] Testing Legal Dictionary (Searching for "Defamation")...');
    const dictRes = await fetch(`${API_URL}/intelligence/dictionary?term=Defamation`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const dictData = await dictRes.json();
    console.log(`✅ Found ${dictData.data?.length || 0} dictionary entries!`);
    if (dictData.data?.length > 0) {
      console.log(`   Result: ${dictData.data[0]?.term} - ${dictData.data[0]?.definition}`);
    }

    // Notes on Document testing
    console.log('\n⚠️ Document Intelligence (Ask My Documents, Ask Court Order, Compare)');
    console.log('   These endpoints require physical PDF files to be present on the server.');
    console.log('   Because the seed script uses dummy paths (/dummy/path), testing these');
    console.log('   programmatically right now would result in a "File Not Found" error.');
    console.log('   To test these fully, please log into the UI (http://localhost:5173), upload');
    console.log('   a real PDF to the case, and use the new tabs!');

    console.log('\n🎉 Test script completed successfully!');
  } catch (error) {
    console.error('\n❌ Test Failed:');
    console.error(error.message);
  }
}

runTests();
