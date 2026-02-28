require('dotenv').config(); // This loads your hidden API keys from a .env file
const express = require('express');
const { OpenAI } = require('openai');

const app = express();
app.use(express.json());

// Initialize OpenAI safely using the environment variable
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY, 
});

app.post('/api/generate', async (req, res) => {
    const userPrompt = req.body.prompt;

    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4-turbo", // Or whichever model you prefer
            messages: [
                {
                    // The System Prompt is crucial: it forces the AI to only output code
                    role: "system", 
                    content: "You are an expert web developer. The user will ask for a website. You must reply ONLY with raw, valid HTML code that includes inline CSS and JavaScript. Do not use markdown formatting like ```html. Do not include any conversational text."
                },
                {
                    role: "user", 
                    content: userPrompt
                }
            ],
            temperature: 0.7,
        });

        const generatedCode = completion.choices[0].message.content;
        res.json({ htmlContent: generatedCode });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to generate code" });
    }
});

app.listen(3000, () => console.log('Server running on port 3000'));