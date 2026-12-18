const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { GoogleGenerativeAI } = require('@google/generative-ai');

initializeApp();
const geminiApiKey = defineSecret('GEMINI_API_KEY');

exports.askConstructionAssistant = onRequest(
  { cors: true, secrets: [geminiApiKey], timeoutSeconds: 60, memory: '512MiB', maxInstances: 5 },
  async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    try {
      const authorization = String(req.headers.authorization || '');
      const match = authorization.match(/^Bearer (.+)$/i);
      if (!match) return res.status(401).json({ error: 'Authentication required' });
      await getAuth().verifyIdToken(match[1]);

      const prompt = String(req.body?.prompt || '').trim();
      const language = String(req.body?.language || 'ar').slice(0, 12);
      if (!prompt) return res.status(400).json({ error: 'Prompt is required' });
      if (prompt.length > 5000) return res.status(413).json({ error: 'Prompt is too long' });
      if (!geminiApiKey.value()) return res.status(503).json({ error: 'AI service is not configured' });

      const ai = new GoogleGenerativeAI(geminiApiKey.value());
      const model = ai.getGenerativeModel({
        model: 'gemini-2.5-flash',
        systemInstruction: [
          'You are PRO BUILD 3D, a construction estimating and design assistant.',
          'Respond in the user requested language. Support construction trades, material takeoffs, measurement conversions, drawing concepts and practical planning.',
          'Show formulas, units, assumptions and calculation steps. Ask for missing dimensions when needed.',
          'Never invent current market prices; clearly label estimates and let the user enter local prices.',
          'Never certify structural safety, electrical safety, gas safety or code compliance. Direct users to a qualified local professional for safety-critical decisions.',
          'Do not claim to create or modify the app 3D model unless the app explicitly provides that capability.'
        ].join(' ')
      });
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: 'Language: ' + language + '\nUser request: ' + prompt }] }]
      });
      const reply = result.response.text();
      return res.status(200).json({ reply });
    } catch (error) {
      console.error('Construction AI request failed:', error);
      const code = error?.code === 'auth/id-token-expired' || error?.code === 'auth/argument-error' ? 401 : 500;
      return res.status(code).json({ error: code === 401 ? 'Session expired. Sign in again.' : 'AI request failed' });
    }
  }
);
