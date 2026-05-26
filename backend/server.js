require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { analyzeText } = require('./analyzer');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Supabase client initialization
const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'placeholder_key';
const supabase = createClient(supabaseUrl, supabaseKey);

// Gemini AI client initialization
const geminiApiKey = process.env.GEMINI_API_KEY || '';
const genAI = geminiApiKey && geminiApiKey !== 'your-gemini-api-key'
  ? new GoogleGenerativeAI(geminiApiKey)
  : null;

const AI_SYSTEM_PROMPT = `[Role]
You are an expert Korean proofreader and communication coach specializing in academic and professional etiquette. Your task is to detect and correct inappropriate or casual phrasing in emails sent by university students to professors.

[Task Instruction]
Analyze the user's input email. Even if the overall meaning is clear, you must critically scan for and fix the following sub-standard or overly casual expressions that are inappropriate for a professor:
1. Casual sentence endings (e.g., "~이다", "~삼을게", "~고").
2. Condescending or impolite remarks masked as greetings (e.g., "바쁠 건데 수고하고" -> Change to "바쁘신 와중에 노고가 많으십니다" or completely remove and replace with a polite closing).

[Output Rules]
1. Output ONLY the final, beautifully refined, and highly respectful email in Korean.
2. Maintain a natural, polite, and professional academic tone (하십시오체/해요체 properly balanced). Do not use overly dramatic or artificial AI-like metaphors.
3. Keep the original core intent (e.g., requesting assignment/exam feedback).
4. No extra explanations, no intro ("Here is your email:"), no markdown code blocks. Just output the text itself.`;

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Text analysis API route
app.post('/api/analyze', (req, res) => {
  const { text, formality } = req.body;
  if (text === undefined) {
    return res.status(400).json({ error: 'Text field is required' });
  }
  const issues = analyzeText(text, formality);
  res.json({ status: 'success', issues });
});

// AI correction API route (Gemini)
app.post('/api/ai-correct', async (req, res) => {
  const { text, formality } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: '교정할 텍스트가 없습니다.' });
  }

  if (!genAI) {
    return res.status(503).json({
      error: 'AI_KEY_NOT_SET',
      message: 'Gemini API 키가 설정되지 않았습니다. backend/.env에서 GEMINI_API_KEY를 설정해 주세요.'
    });
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const formalityNote = formality === 'high'
      ? '격식 수준은 매우 높음(하십시오체 위주)으로 교정해 주세요.'
      : '격식 수준은 보통(해요체 위주)으로 교정해 주세요.';

    const userPrompt = `${formalityNote}\n\n[교정할 메시지]\n${text}`;

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: AI_SYSTEM_PROMPT }] },
        { role: 'model', parts: [{ text: '네, 이해했습니다. 학생이 교수님께 보내는 메일을 정중하고 격식 있는 표현으로 교정해 드리겠습니다. 교정된 결과만 출력하겠습니다.' }] }
      ]
    });

    const result = await chat.sendMessage(userPrompt);
    const correctedText = result.response.text().trim();

    res.json({ status: 'success', corrected: correctedText });
  } catch (err) {
    console.error('Gemini API error:', err.message);
    res.status(500).json({
      error: 'AI_ERROR',
      message: 'AI 교정 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
    });
  }
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
