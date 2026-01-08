const axios = require('axios');

async function debugLogin() {
    try {
        const res = await axios.post('http://localhost:8081/api/auth/login', {
            username: 'hr',
            password: 'hr123'
        });
        const token = res.data.token;
        console.log("Token:", token);

        // Basic decode
        const parts = token.split('.');
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
        console.log("Decoded Payload:", JSON.stringify(payload, null, 2));
    } catch (e) {
        console.error("Login failed:", e.response ? e.response.data : e.message);
    }
}

debugLogin();
