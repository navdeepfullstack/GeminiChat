import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import 'dotenv/config';
import express from "express";
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

// Initialize the model
const model = new ChatGoogleGenerativeAI({
    model: "gemini-1.5-pro",
    maxOutputTokens: 2048,
    apiKey: process.env.GOOGLE_API_KEY
});

const app = express();
app.use(express.json());

// Define the endpoint for prompts
app.post('/api/prompts', async (req, res) => {
    const { prompt } = req.body;

    if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
    }

    try {
        const response = await generateResponse(prompt);
        res.status(200).json({ response: response });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

// Function to generate response based on the prompt
async function generateResponse(prompt) {
    try {
        // For ChatGoogleGenerativeAI, we can directly pass an array of messages
        const messages = [
            { role: "user", content: prompt }
        ];

        const response = await model.invoke(messages, {
            temperature: 0.7,
            maxOutputTokens: 2048
        });

        console.log(response);
        // The response structure might vary, adjust based on actual output
        return typeof response === 'string' ? response : response.content;
    } catch (error) {
        console.error("Error generating response:", error);
        throw error; // Throw the error to be caught by the endpoint handler
    }
}

// Start the Express server
app.listen(4000, () => {
    console.log('SERVER RUNNING ON PORT: 4000');
});