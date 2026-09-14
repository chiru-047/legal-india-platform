const fs = require('fs');

const uploadDocs = async () => {
    try {
        // 1. Login
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'chirag@example.com', password: 'password123' })
        });
        const loginData = await loginRes.json();
        const token = loginData.token;
        const authHeader = 'Bearer ' + token;

        // 2. Get Case ID
        const casesRes = await fetch('http://localhost:5000/api/cases', {
            headers: { 'Authorization': authHeader }
        });
        const casesData = await casesRes.json();
        const legalMatterId = casesData.data[0]._id;
        console.log('Using Legal Matter:', legalMatterId);

        const files = [
            { path: 'C:/Users/chiru/.gemini/antigravity/brain/87bd9510-e93c-435d-b0a9-d08e5d6b502b/.user_uploaded/media_1788198562369.pdf', name: 'Case_File_Complaint_and_Reply.pdf', type: 'doc' },
        ];

        for (const file of files) {
            console.log('Uploading ' + file.name + '...');
            const formData = new FormData();
            
            const fileBuffer = fs.readFileSync(file.path);
            const blob = new Blob([fileBuffer], { type: 'application/pdf' });
            formData.append('documentFile', blob, file.name);
            
            if (file.type === 'order') {
                formData.append('legalMatterId', legalMatterId);
                const res = await fetch('http://localhost:5000/api/court-orders/upload', {
                    method: 'POST',
                    headers: { 'Authorization': authHeader },
                    body: formData
                });
                const resData = await res.json();
                if(!res.ok) throw new Error(JSON.stringify(resData));
                console.log('Court Order ' + file.name + ' uploaded successfully and AI analyzed.');
            } else {
                formData.append('caseId', legalMatterId);
                formData.append('documentName', 'Complete Case File (Complaint & Reply)');
                formData.append('category', 'Evidence');
                const res = await fetch('http://localhost:5000/api/documents', {
                    method: 'POST',
                    headers: { 'Authorization': authHeader },
                    body: formData
                });
                const resData = await res.json();
                if(!res.ok) throw new Error(JSON.stringify(resData));
                console.log('Document ' + file.name + ' uploaded successfully.');
            }
        }
        
        console.log('All files uploaded successfully!');
    } catch (err) {
        console.error('Error:', err.message);
    }
};
uploadDocs();
