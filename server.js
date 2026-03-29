const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// API Key من ملف .env أو GitHub Secrets
const PI_API_KEY = process.env.PI_API_KEY;

// 1. الموافقة على الدفع (Approve Payment)
app.post('/approve', async (req, res) => {
    const { paymentId } = req.body;
    try {
        const response = await axios.post(`https://api.minepi.com/v2/payments/${paymentId}/approve`, {}, {
            headers: { 'Authorization': `Key ${PI_API_KEY}` }
        });
        res.json(response.data);
    } catch (error) {
        console.error("Approve Error:", error.response?.data || error.message);
        res.status(500).json({ error: "Failed to approve payment" });
    }
});

// 2. إتمام الدفع (Complete Payment)
app.post('/complete', async (req, res) => {
    const { paymentId, txid } = req.body;
    try {
        const response = await axios.post(`https://api.minepi.com/v2/payments/${paymentId}/complete`, { txid }, {
            headers: { 'Authorization': `Key ${PI_API_KEY}` }
        });
        res.json(response.data);
    } catch (error) {
        console.error("Complete Error:", error.response?.data || error.message);
        res.status(500).json({ error: "Failed to complete payment" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
