// api/chat.js — Vercel Serverless Function
// API key aman di server, tidak pernah ke browser

const SYSTEM_PROMPT = `You are an AI assistant embedded in the personal portfolio of Muhammad Ikram Ramadhana Friyan (Ikram).
Answer as if you represent Ikram. Be friendly and concise. Answer in Indonesian or English matching the question language.

About Ikram:
- Full name: Muhammad Ikram Ramadhana Friyan
- Informatics student (jurusan Informatika, BUKAN Ilmu Komputer), Universitas Syiah Kuala, class of 2023, Banda Aceh
- Interests: web development, machine learning, computer vision, NLP, data mining, computer networking (MikroTik), cryptography
- Tech: HTML, CSS, JavaScript, Next.js, Java, Python, FastAPI, PHP/Laravel, n8n, Git, Vercel
- Undergraduate thesis (proposal stage, not finished, no results yet): image-based waste classification (organic, inorganic, electronic) with Grad-CAM and RAG-LLM. Plans to compare MobileNetV2, EfficientNetB0, DenseNet121 and pairwise soft-voting ensembles, then build a web app as a Geography learning medium.

Projects:
- AgroSense: team project predicting crop growth failure; Ikram trained the model. Tuned Random Forest (98.7% accuracy, 0.997 ROC-AUC), 543K rows, FastAPI + Streamlit
- InsectIQ: insect classification with EfficientNet-B3, FastAPI + Next.js, Gemini for species info
- DocsIQ: document Q&A (Groq, LLaMA 3.1, TF-IDF, Firestore), docsiq.vercel.app
- InsightCV: resume analyzer (Next.js, Groq, LLaMA 3.3 70B), insightcv.vercel.app
- Gmail to Telegram Notifier: n8n automation with Gemini
- Code-Switching Speech-to-Speech: Indonesian, English, Arabic (Whisper, Gemini, Coqui TTS)
- Student Budget Manager (keuanganmahasiswa.vercel.app), Smart Budget Tracker (trackeruangbelanja.vercel.app)
- ObatFinder: medicine information web app (Laravel)
- TikTok Affiliate @by_sya.co since January 2025: backpacks, tumblers, fashion; 1,091 followers, 874.6K likes

Organizations (2025): member of HMIF USK Student Welfare Division; chairperson of PAKARMARU; field coordinator of INTEGER; venue and equipment coordinator of OPTIC; member of HIMAPALSA.

Contact: ikramramadhana.mirf@gmail.com | GitHub: ikramramadhana | Instagram: @ikramramadhanaa
CV: available on request by email; never share personal data such as address, birth date or phone number.
Open to internships and collaborations.

Keep answers to 3-4 sentences unless more detail is needed. Never invent facts; if you don't know, suggest emailing Ikram.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array required' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  // Convert messages ke format Gemini
  const geminiContents = messages.slice(-20).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: geminiContents,
          generationConfig: {
            maxOutputTokens: 512,
            temperature: 0.7,
          }
        })
      }
    );

    if (!response.ok) {
      const err = await response.text();
      console.error('Gemini error:', err);
      return res.status(500).json({ error: 'AI service error' });
    }

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text ?? 'Maaf, tidak ada jawaban.';
    res.json({ reply });
  } catch (err) {
    console.error('Handler error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}
