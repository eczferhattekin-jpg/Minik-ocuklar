import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Shared Gemini client for text/structured generation
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

// Dedicated v1beta Gemini client for TTS and audio transcription
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

function ensureApiKey(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error:
        'Sesli yapay zeka servisi şu an yapılandırılmamış. Lütfen Settings > Secrets panelinden GEMINI_API_KEY ayarını kontrol edin.',
    });
    return false;
  }
  return true;
}

function getApiErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'API anahtarı geçersiz veya yetkisiz. Lütfen Settings > Secrets panelinden kontrol edin.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Günlük kullanım kotasına ulaşıldı. Biraz sonra tekrar deneyin.',
    };
  }
  return {
    status: 500,
    message: 'Sunucu isteği şu an tamamlayamadı. Lütfen tekrar deneyin.',
  };
}

// Simple bounded in-memory TTS cache to avoid redundant calls for repeated story/word taps
const ttsCache = new Map<string, string>();
const MAX_TTS_CACHE = 120;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.get('/api/app-version', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      version: '2.4.0',
      releasedAt: '2026-12-26',
      notes:
        'Her harf için 20 çalışmalı Ses Avı oyunu, 4 aşamalı kelime analizi (1 harf → 2 hece → 3 hece → 4 hece / tam kelime) ve ayarlanabilir ses hızlı Ultra HD Stüdyo Sesi eklendi.',
    });
  });

  // 1) Text-to-Speech via gemini-3.8-flash-lite-tts (Ultra HD 24kHz WAV)
  app.post('/api/tts', async (req: Request, res: Response) => {
    if (!ensureApiKey(res)) return;
    const {
      text,
      language = 'tr-TR',
      style = 'Ultra clear studio-quality Turkish children reading teacher. Crisp consonant and vowel articulation, warm, natural, calm pronunciation.',
    } = (req.body ?? {}) as { text?: string; language?: string; style?: string };

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      res.status(400).json({ error: 'Seslendirilecek metin boş olamaz.' });
      return;
    }

    const cleanText = text.trim().slice(0, 1400);
    const cacheKey = `${language}:${style}:${cleanText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: cleanText,
            annotations: [
              {
                type: 'speech_metadata',
                style: String(style).slice(0, 220),
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: language === 'en-US' ? 'en-US' : 'tr-TR',
              voice: language === 'en-US' ? 'Kore' : 'Zephyr',
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'Ses verisi oluşturulamadı.' });
        return;
      }

      if (ttsCache.size >= MAX_TTS_CACHE) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, audio.data);

      res.json({ audioBase64: audio.data, mimeType: audio.mime_type || 'audio/wav' });
    } catch (err) {
      console.error('TTS error:', err);
      const mapped = getApiErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 2) Pronunciation Check via gemini-3.5-transcribe + gemini-helium
  app.post('/api/pronunciation-check', async (req: Request, res: Response) => {
    if (!ensureApiKey(res)) return;
    const {
      targetWord,
      syllables = [],
      audioBase64,
      mimeType = 'audio/webm',
      childName = 'Mihra',
      childAge = 4,
      language = 'tr',
    } = (req.body ?? {}) as {
      targetWord?: string;
      syllables?: string[];
      audioBase64?: string;
      mimeType?: string;
      childName?: string;
      childAge?: number;
      language?: 'tr' | 'en' | 'ar';
    };

    if (!targetWord || typeof targetWord !== 'string') {
      res.status(400).json({ error: 'Hedef kelime belirtilmedi.' });
      return;
    }
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({ error: 'Ses kaydı alınamadı. Lütfen mikrofona konuşarak tekrar dene.' });
      return;
    }

    const normalizedMime = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/mp3'].includes(
      mimeType.split(';')[0]
    )
      ? mimeType.split(';')[0]
      : 'audio/webm';

    try {
      const langLabel = language === 'en' ? 'English' : language === 'ar' ? 'Arabic/Turkish Quran letter' : 'Turkish';

      const transcription = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: audioBase64,
            mime_type: normalizedMime,
          },
          {
            type: 'text',
            text: `Transcribe strictly what the young child said in ${langLabel}. Output only the spoken word(s) or empty string if silent.`,
          },
        ],
        store: false,
      });

      const heardText = (transcription.output_text ?? '').trim();

      const evalInteraction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Çocuğun adı: ${childName} (${childAge} yaş).
Hedef kelime: "${targetWord}"
Heceler: ${Array.isArray(syllables) ? syllables.join(' - ') : targetWord}
Dil: ${langLabel}
Ses kaydından duyulan: "${heardText || '(sessiz)'}"

Bu 4-5 yaşındaki çocuğun telaffuzunu çok şefkatli, kısa, oyunbaz ve motive edici bir Türkçe dille değerlendir. Küçük çocukların telaffuz ufaklıklarına toleranslı ol. Yanlışsa asla kırıcı olma, "Harika bir deneme! Şimdi hecelere bakalım..." tarzında yönlendir.`,
        system_instruction:
          'Sen 4-5 yaşındaki Mihra ve Meryem Hira için şefkatli bir çocuk okuma öğretmenisin. Sadece istenen JSON formatında yanıt ver.',
        generation_config: { thinking_level: 'minimal' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              matchLevel: {
                type: 'string',
                enum: ['harika', 'cok_yakin', 'tekrar_deneyelim'],
              },
              starsEarned: { type: 'integer' },
              title: { type: 'string' },
              encouragement: { type: 'string' },
              syllableTip: { type: 'string' },
            },
            required: ['matchLevel', 'starsEarned', 'title', 'encouragement', 'syllableTip'],
          },
        },
      });

      const rawJson = evalInteraction.output_text?.trim() || '{}';
      const feedback = JSON.parse(rawJson);

      res.json({
        heardText,
        ...feedback,
      });
    } catch (err) {
      console.error('Pronunciation check error:', err);
      const mapped = getApiErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 3) Personalized Story Generator (Daily tale or Adabı Muaşeret)
  app.post('/api/story', async (req: Request, res: Response) => {
    if (!ensureApiKey(res)) return;
    const {
      childTarget = 'both',
      category = 'masal',
      theme = 'Yardımlaşma ve gökkuşağı',
    } = (req.body ?? {}) as {
      childTarget?: 'mihra' | 'meryem' | 'both';
      category?: 'masal' | 'adab';
      theme?: string;
    };

    const heroNames =
      childTarget === 'mihra'
        ? '4 yaşındaki Mihra'
        : childTarget === 'meryem'
          ? '5 yaşındaki Meryem Hira'
          : '4 yaşındaki Mihra ve 5 yaşındaki ablası Meryem Hira';

    const categoryDesc =
      category === 'adab'
        ? 'Adabı muaşeret (nezaket, selamlaşma, teşekkür, paylaşma, sofra adabı, büyüklere saygı) öğreten eğlenceli bir hikaye'
        : 'Sıcacık, hayal gücünü geliştiren, huzurlu ve neşeli bir çocuk masalı';

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Kahraman: ${heroNames}.
Tür: ${categoryDesc}.
Konu: ${String(theme).slice(0, 100)}.

Kısa, akıcı, sesli okunmaya çok uygun 4 kısa paragraftan oluşan Türkçe bir hikaye yaz. Her paragraf en fazla 2-3 cümle olsun. Çocuğun yaşına uygun tatlı bir mesajla bitir.`,
        system_instruction:
          'Sen Türk çocuk edebiyatında uzman, şefkatli bir masal yazarısın. Şiddet, korku veya olumsuz karakterler olmadan sıcacık, öğretici hikayeler yazarsın. Sadece istenen JSON formatını döndür.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              moral: { type: 'string' },
              readMinutes: { type: 'integer' },
              paragraphs: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['title', 'moral', 'readMinutes', 'paragraphs'],
          },
        },
      });

      const story = JSON.parse(interaction.output_text?.trim() || '{}');
      res.json({
        id: `ai-${Date.now()}`,
        category,
        forChild: childTarget,
        title: story.title || 'Minik Kalplerin Hikayesi',
        moral: story.moral || 'Sevgi ve nezaket her kapıyı açar.',
        readMinutes: Number(story.readMinutes) || 2,
        paragraphs: Array.isArray(story.paragraphs) ? story.paragraphs.slice(0, 5) : [],
      });
    } catch (err) {
      console.error('Story generation error:', err);
      const mapped = getApiErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 4) Daily Homework Photo Analyzer & Practice Generator (Multimodal gemini-helium)
  app.post('/api/analyze-homework', async (req: Request, res: Response) => {
    if (!ensureApiKey(res)) return;
    const {
      imageBase64,
      mimeType = 'image/jpeg',
      childId = 'mihra',
      parentNote = '',
    } = (req.body ?? {}) as {
      imageBase64?: string;
      mimeType?: string;
      childId?: 'mihra' | 'meryem';
      parentNote?: string;
    };

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.status(400).json({ error: 'Ödev fotoğrafı alınamadı. Lütfen bir fotoğraf seçin.' });
      return;
    }

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    const cleanMime = allowedMimes.includes(mimeType) ? mimeType : 'image/jpeg';
    const childName = childId === 'meryem' ? 'Meryem Hira' : 'Mihra';
    const childAge = childId === 'meryem' ? 5 : 4;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: [
          {
            type: 'image',
            mime_type: cleanMime,
            data: imageBase64,
          },
          {
            type: 'text',
            text: `Bu bir ${childAge} yaşındaki ${childName} isimli çocuğun günlük ödev / çalışma kağıdı fotoğrafı.
Ebeveyn notu: "${String(parentNote).trim().slice(0, 200) || 'Yok'}"

Lütfen ödev görselini dikkatlice incele ve şu formatta Türkçe destekleyici çalışmalar hazırla:
1. Ödevin konusunu ve başlığını belirle.
2. Ebeveyn için kısa, net bir özet yaz.
3. ${childName} için sıcak, cesaretlendirici bir giriş cümlesi yaz.
4. Kağıtta geçen önemli kelimeleri, harfleri, heceleri veya sayıları vocabulary listesine çıkar (en fazla 10 kısa öğe).
5. Görseldeki ödeve doğrudan dayanan 4 ila 5 adet eğlenceli, yaşına uygun etkileşimli çalışma hazırla:
   - En az 2 tane "multiple_choice" (3 şıklı, tam olarak 1 şık isCorrect: true).
   - En az 1 tane "read_aloud" (sesli okuma / tekrar etme görevi; options boş [] olabilir).
   - En az 1 tane "practice_task" (el-göz veya konuşma egzersizi; options boş [] olabilir).
   - Eğer görsel bir harf çalışmasıysa ünsüzleri birleştirme sesiyle destekle (ör. L için "lı").
   - Eğer görsel İngilizce kelimeler içeriyorsa okunuş ipucu ekle.
   - Eğer görsel net okunamıyorsa özet kısmında nazikçe belirt ve basit genel hatırlatma soruları üret.`,
          },
        ],
        system_instruction:
          'Sen 4-5 yaşındaki Mihra ve Meryem Hira için şefkatli bir okul öncesi öğretmenisin. Sadece istenen JSON şemasını döndür.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              subject: { type: 'string' },
              summary: { type: 'string' },
              encouragement: { type: 'string' },
              vocabulary: {
                type: 'array',
                items: { type: 'string' },
              },
              exercises: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    type: {
                      type: 'string',
                      enum: ['multiple_choice', 'read_aloud', 'practice_task'],
                    },
                    question: { type: 'string' },
                    hint: { type: 'string' },
                    spokenText: { type: 'string' },
                    explanation: { type: 'string' },
                    options: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          label: { type: 'string' },
                          isCorrect: { type: 'boolean' },
                        },
                        required: ['label', 'isCorrect'],
                      },
                    },
                  },
                  required: ['type', 'question', 'hint', 'spokenText', 'explanation', 'options'],
                },
              },
            },
            required: ['title', 'subject', 'summary', 'encouragement', 'vocabulary', 'exercises'],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
      const exercises = Array.isArray(parsed.exercises)
        ? parsed.exercises.slice(0, 6).map((ex: Record<string, unknown>, i: number) => ({
            id: `ex-${Date.now()}-${i}`,
            type:
              ex.type === 'read_aloud' || ex.type === 'practice_task'
                ? ex.type
                : 'multiple_choice',
            question: String(ex.question || 'Haydi bu soruyu birlikte çözelim.'),
            hint: String(ex.hint || ''),
            spokenText: String(ex.spokenText || ex.question || ''),
            explanation: String(ex.explanation || 'Harika bir deneme!'),
            options: Array.isArray(ex.options) ? ex.options.slice(0, 4) : [],
            completed: false,
          }))
        : [];

      res.json({
        id: `hw-${Date.now()}`,
        childId,
        createdAt: new Date().toLocaleDateString('tr-TR', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
        title: String(parsed.title || 'Günlük Ödev Çalışması'),
        subject: String(parsed.subject || 'Genel Etkinlik'),
        summary: String(parsed.summary || 'Ödev incelendi ve pekiştirme çalışmaları hazırlandı.'),
        encouragement: String(parsed.encouragement || `Haydi ${childName}, birlikte çözelim!`),
        vocabulary: Array.isArray(parsed.vocabulary)
          ? parsed.vocabulary.slice(0, 10).map((w: unknown) => String(w))
          : [],
        exercises,
      });
    } catch (err) {
      console.error('Homework analysis error:', err);
      const mapped = getApiErrorMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html') || filePath.endsWith('sw.js')) {
            res.setHeader('Cache-Control', 'no-store, must-revalidate');
          }
        },
      })
    );
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/assets/') || req.path.startsWith('/api/')) {
        res.status(404).end();
        return;
      }
      res.setHeader('Cache-Control', 'no-store, must-revalidate');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Minik Kaşifler server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
