const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.post('/', async (req, res) => {
    try {
        const { merchantId, token } = req.body;

        if (!merchantId || !token) {
            return res.status(400).json({ status: false, message: 'Missing merchantId or token' });
        }

        // Current timestamp for today
        const now = Date.now();
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const sDate = startOfDay.getTime();
        const eDate = now;

        const targetUrl = `https://payments-tesseract.bharatpe.in/api/v1/merchant/transactions?module=PAYMENT_QR&merchantId=${merchantId}&sDate=${sDate}&eDate=${eDate}&pageSize=10&pageCount=0&isFromOtDashboard=1`;

        const response = await axios.get(targetUrl, {
            headers: {
                'Accept': 'application/json, text/javascript, */*; q=0.01',
                'Accept-Language': 'en-US,en;q=0.9',
                'Origin': 'https://enterprise.bharatpe.in',
                'Referer': 'https://enterprise.bharatpe.in/',
                'Token': token,
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            timeout: 10000
        });

        return res.json(response.data);

    } catch (error) {
        console.error('Proxy Error:', error.response ? error.response.data : error.message);
        return res.status(500).json({ 
            status: false, 
            message: 'Proxy failed to fetch data',
            error: error.response ? error.response.data : error.message 
        });
    }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
    console.log(`Proxy server running on port ${PORT}`);
});
