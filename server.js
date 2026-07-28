const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

app.get('/api/v1/merchant/transactions', async (req, res) => {
    try {
        const token = req.headers['token'] || req.headers['Token'];
        
        // Dynamic query parameters read karein
        const queryString = new URLSearchParams(req.query).toString();
        const targetUrl = `https://payments-tesseract.bharatpe.in/api/v1/merchant/transactions?${queryString}`;

        const response = await axios.get(targetUrl, {
            headers: {
                'accept': 'application/json, text/javascript, */*; q=0.01',
                'accept-language': 'en-US,en;q=0.9,ja;q=0.8,hi;q=0.7',
                'origin': 'https://enterprise.bharatpe.in',
                'referer': 'https://enterprise.bharatpe.in/',
                'sec-ch-ua': '"NotA=Brand";v="8", "Chromium";v="150", "Google Chrome";v="150"',
                'sec-ch-ua-mobile': '?1',
                'sec-ch-ua-platform': '"Android"',
                'sec-fetch-dest': 'empty',
                'sec-fetch-mode': 'cors',
                'sec-fetch-site': 'same-site',
                'token': token,
                'user-agent': 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36'
            },
            timeout: 10000
        });

        res.json(response.data);
    } catch (error) {
        if (error.response) {
            res.status(error.response.status).json(error.response.data);
        } else {
            res.status(500).json({ status: false, message: error.message });
        }
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));