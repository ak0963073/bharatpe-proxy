const express = require('express');
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');

puppeteer.use(StealthPlugin());

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.post('/', async (req, res) => {
    let browser = null;
    try {
        const { merchantId, token } = req.body;

        if (!merchantId || !token) {
            return res.status(400).json({ status: false, message: 'Missing merchantId or token' });
        }

        const now = Date.now();
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const sDate = startOfDay.getTime();
        const eDate = now;

        const targetUrl = `https://payments-tesseract.bharatpe.in/api/v1/merchant/transactions?module=PAYMENT_QR&merchantId=${merchantId}&sDate=${sDate}&eDate=${eDate}&pageSize=10&pageCount=0&isFromOtDashboard=1`;

        browser = await puppeteer.launch({
            headless: 'new',
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-accelerated-2d-canvas',
                '--disable-gpu'
            ]
        });

        const page = await browser.newPage();
        
        await page.setExtraHTTPHeaders({
            'Token': token,
            'Origin': 'https://enterprise.bharatpe.in',
            'Referer': 'https://enterprise.bharatpe.in/'
        });

        const response = await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 30000 });
        const content = await page.evaluate(() => document.body.innerText);

        await browser.close();

        try {
            const jsonResponse = JSON.parse(content);
            return res.json(jsonResponse);
        } catch (e) {
            return res.status(500).json({ status: false, message: 'Invalid JSON response from target', raw: content });
        }

    } catch (error) {
        if (browser) await browser.close();
        console.error('Proxy Error:', error.message);
        return res.status(500).json({ status: false, message: 'Proxy execution failed', error: error.message });
    }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
