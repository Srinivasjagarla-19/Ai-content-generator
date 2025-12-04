require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const TYPE_MAPPING = {
    'social_media': 'Social Media Caption',
    'blog_idea': 'Blog Post Idea',
    'product_description': 'Product Description',
    'email_template': 'Email Template'
};

app.post('/api/generate', async (req, res) => {
    try {
        const { type, prompt } = req.body;

        if (!prompt || !prompt.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid prompt.'
            });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                success: false,
                message: 'Server configuration error: API Key missing.'
            });
        }

        const typeLabel = TYPE_MAPPING[type] || 'Content';

        const finalPrompt = `Generate a ${typeLabel} about: ${prompt}. Keep it engaging, professional, and concise.`;

        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const result = await model.generateContent(finalPrompt);
        const response = await result.response;
        const text = response.text();

        res.json({
            success: true,
            content: text
        });

    } catch (error) {
        console.error('Error generating content:', error);

        let errorMessage = 'Something went wrong. Please try again.';

        if (error.message && error.message.includes('API key')) {
            errorMessage = 'Invalid or missing API key.';
        } else if (error.status === 429) {
            errorMessage = 'API limit reached. Try again later.';
        }

        res.status(500).json({
            success: false,
            message: errorMessage
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
