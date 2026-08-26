const express = require('express');
const nodeMailer = require('nodemailer');
const body_parser = require('body-parser');
const path = require('path');
const cron = require('node-cron');
const PORT = 8080;
const app = express();
const newsAPIKey = 'aca71491bf974cb68aa5d5068cc8289d';
const weather_API = 'e1eaa06d8e57ecc97f5059ad5de3a0e4';

app.use(body_parser.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

async function sendDailyEmail() {
    try {
        const city = 'New York';
        const username = 'User';
        const email = 'zg94005@gmail.com';
        
        const weather_API_url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${weather_API}&units=metric`;
        const news_API_url = `https://newsapi.org/v2/top-headlines?country=us&category=technology&apiKey=${newsAPIKey}`;
        
        const [weatherResponse, newsResponse] = await Promise.all([
            fetch(weather_API_url),
            fetch(news_API_url)
        ]);
        
        if (!weatherResponse.ok) {
            throw new Error(`Weather API error: ${weatherResponse.status}`);
        }
        if (!newsResponse.ok) {
            throw new Error(`News API error: ${newsResponse.status}`);
        }
        
        const weatherData = await weatherResponse.json();
        const newsData = await newsResponse.json();
        
        const temperature = weatherData.main.temp;
        const weatherDescription = weatherData.weather[0].description;
        const humidity = weatherData.main.humidity;
        const windSpeed = weatherData.wind.speed;
        
        let newsText = '';
        if (newsData.status === 'ok' && newsData.articles.length > 0) {
            newsText = newsData.articles.slice(0, 3).map((article, index) => {
                return `${index + 1}. ${article.title}\n   Source: ${article.source.name}\n   ${article.description || 'No description available'}\n`;
            }).join('\n');
        } else {
            newsText = 'No news articles found for today.';
        }
        
        let transporter = nodeMailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'zg94005@gmail.com',
                pass: 'xherivfmutrylyeh'
            } 
        });
        
        let mailOptions = {
            from: 'zg94005@gmail.com',
            to: email,
            subject: 'Your daily dose of EM_news',
            text: `Hi ${username},

Weather update for ${city}:
- Temperature: ${temperature}°C
- Conditions: ${weatherDescription}
- Humidity: ${humidity}%
- Wind Speed: ${windSpeed} m/s

Top Technology News:
${newsText}

Stay safe!`
        };
        
        let info = await transporter.sendMail(mailOptions);
        console.log('Daily email sent: ' + info.response);
        return info;
        
    } catch (error) {
        console.error('Error sending daily email:', error);
        throw error;
    }
}

app.post('/', async (req, res) => {
    try {
        let { username, email, city } = req.body;
        
        const weather_API_url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${weather_API}&units=metric`;
        const news_API_url = `https://newsapi.org/v2/top-headlines?country=us&category=technology&apiKey=${newsAPIKey}`;
        
        const [weatherResponse, newsResponse] = await Promise.all([
            fetch(weather_API_url),
            fetch(news_API_url)
        ]);
        
        if (!weatherResponse.ok) {
            throw new Error(`Weather API error: ${weatherResponse.status}`);
        }
        if (!newsResponse.ok) {
            throw new Error(`News API error: ${newsResponse.status}`);
        }
        
        const weatherData = await weatherResponse.json();
        const newsData = await newsResponse.json();
        
        const temperature = weatherData.main.temp;
        const weatherDescription = weatherData.weather[0].description;
        const humidity = weatherData.main.humidity;
        const windSpeed = weatherData.wind.speed;
        
        let newsText = '';
        if (newsData.status === 'ok' && newsData.articles.length > 0) {
            newsText = newsData.articles.slice(0, 3).map((article, index) => {
                return `${index + 1}. ${article.title}\n   Source: ${article.source.name}\n   ${article.description || 'No description available'}\n`;
            }).join('\n');
        } else {
            newsText = 'No news articles found for today.';
        }
        
        let transporter = nodeMailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'zg94005@gmail.com',
                pass: 'xherivfmutrylyeh'
            } 
        });
        
        let mailOptions = {
            from: 'zg94005@gmail.com',
            to: email,
            subject: 'Your daily dose of EM_news',
            text: `Hi ${username},

Weather update for ${city}:
- Temperature: ${temperature}°C
- Conditions: ${weatherDescription}
- Humidity: ${humidity}%
- Wind Speed: ${windSpeed} m/s

Top Technology News:
${newsText}

Stay safe!`
        };
        
        let info = await transporter.sendMail(mailOptions);
        console.log('Email sent: ' + info.response);
        res.send('Service started - Weather and news information sent to your email!');
        
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send(`Error: ${error.message}`);
    }
});

cron.schedule('0 8 * * *', () => {
    console.log('Running daily email job at 8:00 AM');
    sendDailyEmail().catch(error => {
        console.error('Cron job failed:', error);
    });
});

app.listen(PORT, () => {
    console.log(`Website ready on port: ${PORT}`);
    console.log('Daily email will be sent at 8:00 AM every day');
});