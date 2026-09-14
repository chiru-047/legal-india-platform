const fs = require('fs');

const uploadDocs = async () => {
    try {
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'chirag@example.com', password: 'password123' })
        });
        const loginData = await loginRes.json();
        const token = loginData.token;
        const authHeader = 'Bearer ' + token;

        const casesRes = await fetch('http://localhost:5000/api/cases', {
            headers: { 'Authorization': authHeader }
        });
        const casesData = await casesRes.json();
        const legalMatterId = casesData.data[0]._id;

        const files = [
            { path: 'C:/Users/chiru/.gemini/antigravity/brain/87bd9510-e93c-435d-b0a9-d08e5d6b502b/.user_uploaded/media_1788198562138.pdf', name: 'Order_29_09_2025.pdf', type: 'order' },
            { path: 'C:/Users/chiru/.gemini/antigravity/brain/87bd9510-e93c-435d-b0a9-d08e5d6b502b/.user_uploaded/media_1788198562139.pdf', name: 'Order_28_08_2025.pdf', type: 'order' },
        ];

        for (const file of files) {
            console.log('Uploading ' + file.name + '...');
            const formData = new FormData();
            
            const fileBuffer = fs.readFileSync(file.path);
            const blob = new Blob([fileBuffer], { type: 'application/pdf' });
            formData.append('documentFile', blob, file.name);
            formData.append('legalMatterId', legalMatterId);
            
            const res = await fetch('http://localhost:5000/api/court-orders/upload', {
                method: 'POST',
                headers: { 'Authorization': authHeader },
                body: formData
            });
            const resData = await res.json();
            if(!res.ok) {
                 console.log("Error uploading " + file.name + ": ", JSON.stringify(resData));
            } else {
                console.log('Court Order ' + file.name + ' uploaded successfully and AI analyzed.');
            }
        }
        
    } catch (err) {
        console.error('Error:', err.message);
    }
};
uploadDocs();
