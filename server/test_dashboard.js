async function test() {
  try {
    // 1. Login as citizen
    const res1 = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'rahul@example.com', password: 'password123' })
    });
    const data1 = await res1.json();
    const token = data1.token;
    console.log("Citizen Login:", Object.keys(data1.user || {}));

    // 2. Fetch cases
    const res2 = await fetch('http://localhost:5000/api/cases?limit=5', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data2 = await res2.json();
    console.log("Cases response keys:", Object.keys(data2));
    console.log("Cases success:", data2.success);
    console.log("Cases data type:", Array.isArray(data2.data) ? 'Array' : typeof data2.data);
    
    // 3. Fetch documents
    const res3 = await fetch('http://localhost:5000/api/documents?limit=1', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data3 = await res3.json();
    console.log("Docs response keys:", Object.keys(data3));
    console.log("Docs data type:", Array.isArray(data3.data) ? 'Array' : typeof data3.data);

  } catch(e) {
    console.log("Error:", e.message);
  }
}
test();
