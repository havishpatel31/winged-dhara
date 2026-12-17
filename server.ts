import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface VerifySelfieResult {
  is_inappropriate: boolean;
  is_selfie_portrait: boolean;
  has_good_lighting: boolean;
  lighting_score: 'good' | 'too_dark' | 'overexposed' | 'unclear';
  reason: string;
}

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.post('/api/verify-selfie', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body as {
        imageBase64?: string;
        mimeType?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({ error: 'Please upload an image file.' });
        return;
      }

      if (!mimeType || !ALLOWED_MIME_TYPES.has(mimeType)) {
        res.status(400).json({ error: 'Unsupported image format. Please upload a JPEG, PNG, or WebP selfie.' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error: 'Selfie verification service is not configured. Please check GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        store: false,
        system_instruction:
          'You are an image safety and lighting moderator for a personal styling consultation platform. Inspect the uploaded photo strictly and objectively. Flag inappropriate content (nudity, sexually explicit imagery, graphic violence, hate symbols, illegal content, or harassment) with is_inappropriate: true. Check if a real human face/portrait is clearly visible for styling (is_selfie_portrait) and whether the face has sufficient, clear, balanced lighting to judge skin undertone and facial features (has_good_lighting).',
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: imageBase64,
          },
          {
            type: 'text',
            text: 'Evaluate this uploaded photo for safety, whether it is a clear human selfie/portrait, and whether the lighting on the face is good enough for color & undertone analysis.',
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              is_inappropriate: {
                type: 'boolean',
                description:
                  'True if the image contains nudity, sexually explicit content, violence, hate symbols, or abusive/inappropriate material.',
              },
              is_selfie_portrait: {
                type: 'boolean',
                description:
                  'True if a human face/portrait is clearly visible for a styling consultation.',
              },
              has_good_lighting: {
                type: 'boolean',
                description:
                  'True if the face is well-lit and clear enough to assess skin undertone and facial shape.',
              },
              lighting_score: {
                type: 'string',
                enum: ['good', 'too_dark', 'overexposed', 'unclear'],
                description: 'Lighting quality classification.',
              },
              reason: {
                type: 'string',
                description: 'Concise 1-2 sentence explanation for the user.',
              },
            },
            required: [
              'is_inappropriate',
              'is_selfie_portrait',
              'has_good_lighting',
              'lighting_score',
              'reason',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Verification could not inspect the image. Please try another photo.' });
        return;
      }

      const parsed = JSON.parse(rawText) as VerifySelfieResult;

      if (parsed.is_inappropriate) {
        const incidentId = `REP-${Date.now().toString(36).toUpperCase()}`;
        console.warn(`[SAFETY REPORT] Inappropriate upload detected (${incidentId}).`);
        res.status(200).json({
          ...parsed,
          reported: true,
          incidentId,
        });
        return;
      }

      res.status(200).json({
        ...parsed,
        reported: false,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to verify selfie right now.';
      console.error('Selfie verification error:', err);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

createApp();
