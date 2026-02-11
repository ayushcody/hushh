import express from 'express';
import multer from 'multer';
import fs from 'fs';
import OpenAI from 'openai';
import path from 'path';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// Initialize OpenAI (safe to fail if no key)
let openai: OpenAI | null = null;
if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });
} else {
    console.warn('[Voice] OPENAI_API_KEY not found. Using Mock Transcriber.');
}

// POST /api/voice/transcribe
router.post('/transcribe', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No audio file provided' });
        }

        const filePath = req.file.path;
        console.log(`[Voice] Received audio file: ${filePath} (${req.file.size} bytes)`);

        let transcriptionText = '';

        if (openai) {
            try {
                const response = await openai.audio.transcriptions.create({
                    file: fs.createReadStream(filePath),
                    model: 'whisper-1',
                });
                transcriptionText = response.text;
                console.log('[Voice] OpenAI Transcription:', transcriptionText);
            } catch (apiError: any) {
                console.error('[Voice] OpenAI API Error:', apiError);
                // Fallback to mock if API fails
                transcriptionText = "I'm sorry, I couldn't process your voice command via the API.";
            }
        } else {
            // Mock Transcription Logic for Demo
            // In a real mock, we might select random phrases, but here we'll be generic
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate processing time
            const mockPhrases = [
                "Find me the best price for iPhone 15",
                "Check my recent orders",
                "Is my data safe?",
                "Show me some cool sneakers"
            ];
            transcriptionText = mockPhrases[Math.floor(Math.random() * mockPhrases.length)];
            console.log('[Voice] Mock Transcription:', transcriptionText);

            // Append a note so the user knows it's a mock
            transcriptionText += " (Mock Voice)";
        }

        // Cleanup file
        fs.unlinkSync(filePath);

        res.json({ text: transcriptionText });

    } catch (error: any) {
        console.error('[Voice] Transcription Error:', error);
        // Ensure cleanup even on error
        if (req.file) {
            try { fs.unlinkSync(req.file.path); } catch (e) { /* ignore */ }
        }
        res.status(500).json({ error: error.message });
    }
});

export default router;
