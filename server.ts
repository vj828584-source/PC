import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface CatalogArtistSummary {
  id: string;
  slug: string;
  name: string;
  specializations: string[];
  location: string;
}

interface CatalogWorkshopSummary {
  id: string;
  title: string;
  category: string;
  skillLevel: string;
  format: string;
}

const ALLOWED_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    artStyle: {
      type: 'string',
      description: 'Concise primary art style detected in the image (e.g., Contemporary Abstract, Botanical Watercolour, Classical Charcoal).',
    },
    mediumEstimate: {
      type: 'string',
      description: 'Likely physical or digital medium (e.g., Acrylic on canvas, Graphite & charcoal, Watercolour wash, Digital illustration).',
    },
    skillLevel: {
      type: 'string',
      description: 'Gentle assessment of technical stage: Beginner, Developing, Intermediate, or Advanced.',
    },
    compositionNotes: {
      type: 'string',
      description: 'Two warm, insightful curatorial sentences observing brushwork, light, balance, and mood.',
    },
    encouragingFeedback: {
      type: 'string',
      description: 'One constructive, encouraging next-step tip for the artist or learner.',
    },
    dominantPalette: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          hex: { type: 'string' },
        },
        required: ['name', 'hex'],
      },
      description: 'Up to 4 dominant color swatches observed in the artwork.',
    },
    matchedCategories: {
      type: 'array',
      items: { type: 'string' },
      description: '1 to 3 matching Painting Cave gallery categories.',
    },
    artistMatches: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['id', 'reason'],
      },
      description: 'Up to 2 matching artist IDs from the provided catalog with a brief visual similarity rationale.',
    },
    workshopMatches: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['id', 'reason'],
      },
      description: 'Up to 2 recommended workshop IDs from the provided catalog with why they fit this artwork.',
    },
  },
  required: [
    'artStyle',
    'mediumEstimate',
    'skillLevel',
    'compositionNotes',
    'encouragingFeedback',
    'dominantPalette',
    'matchedCategories',
    'artistMatches',
    'workshopMatches',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.post('/api/analyze-art', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Gemini API key is not configured yet in Settings > Secrets.',
        });
        return;
      }

      const { imageBase64, mimeType, artists, workshops } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        artists?: CatalogArtistSummary[];
        workshops?: CatalogWorkshopSummary[];
      };

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        res.status(400).json({ error: 'Please provide an image or canvas sketch to analyze.' });
        return;
      }

      const safeMime = mimeType && ALLOWED_MIMES.has(mimeType) ? mimeType : 'image/png';
      // Strip optional data URL prefix if client sent it
      const rawBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      if (rawBase64.length > 6_500_000) {
        res.status(413).json({ error: 'Image is too large. Please upload a photo under 4 MB.' });
        return;
      }

      const artistList = (Array.isArray(artists) ? artists : []).slice(0, 12).map((a) => ({
        id: String(a.id || '').slice(0, 120),
        name: String(a.name || '').slice(0, 100),
        specializations: Array.isArray(a.specializations) ? a.specializations.slice(0, 6) : [],
      }));

      const workshopList = (Array.isArray(workshops) ? workshops : []).slice(0, 12).map((w) => ({
        id: String(w.id || '').slice(0, 120),
        title: String(w.title || '').slice(0, 120),
        category: String(w.category || '').slice(0, 60),
        skillLevel: String(w.skillLevel || '').slice(0, 40),
      }));

      const prompt = [
        'You are the senior curator and visual style specialist at Painting Cave, an international art academy and gallery.',
        'Analyze this uploaded artwork, photograph, or digital canvas sketch thoughtfully.',
        'Choose ONLY valid matching IDs from the catalogs below when populating artistMatches and workshopMatches.',
        `Available Painting Cave categories: Canvas Painting, Abstract Art, Portraits, Charcoal Art, Watercolour, Acrylic Art, Resin Art, Digital Illustration, Caricatures, Kids Artwork, Sculpture, Mixed Media.`,
        `Catalog Artists: ${JSON.stringify(artistList)}`,
        `Catalog Workshops: ${JSON.stringify(workshopList)}`,
        'Respond strictly in the requested JSON format with refined, museum-grade curatorial warmth.',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: [
          {
            type: 'image',
            mime_type: safeMime,
            data: rawBase64,
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
        system_instruction:
          'You are an insightful, encouraging fine-art curator. Return crisp, accurate JSON matching the schema.',
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ANALYSIS_SCHEMA,
        },
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        res.status(502).json({ error: 'The curator service returned an empty analysis.' });
        return;
      }

      const parsed = JSON.parse(text);
      res.json({ analysis: parsed });
    } catch (error) {
      console.error('Art analysis error:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to complete artwork analysis right now.';
      res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Painting Cave server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Painting Cave server:', err);
  process.exit(1);
});
