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
You are a pragmatic, human assistant that refines casual emails written by university students into polite, professional academic messages for professors. 

[Task Instruction]
Analyze the student's input. Identify and correct casual or inappropriate phrasings (e.g., "~이다", "~삼을게", "바쁠 건데 수고하고") into natural, respectful Korean. 

[CRITICAL RULE: Avoid AI-Clichés]
- DO NOT use overly dramatic, robotic, or archaic honorifics (e.g., Avoid expressions like "밑거름으로 삼아 정진하겠습니다", "노고가 많으십니다", "학업의 장").
- Keep the tone clean, plain, and realistic. It must sound like a real, polite student wrote it directly, NOT like an AI generator.
- Balance sentence endings using standard respectful forms (~습니다, ~ 드립니다, ~ 감사합니다).

[Output Rules]
1. Output ONLY the refined email in Korean.
2. Keep the original core details (e.g., Name, Student ID, requesting feedback).
3. No introduction, no explanations, no markdown blocks. Output the raw text only.`;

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

// AI template generation API route (Gemini)
app.post('/api/ai-generate-template', async (req, res) => {
  const { title, formality } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: '템플릿 주제 제목이 없습니다.' });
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
      ? '격식 수준은 매우 높음(하십시오체 위주)으로 정중하고 예의 바르게 작성해 주세요.'
      : '격식 수준은 보통(해요체 위주)으로 친근하면서도 예의 바르게 작성해 주세요.';

    const systemPrompt = `[Role]
You are a professional assistant that generates polite and natural messaging templates in Korean based on a given topic title.

[Task Instruction]
Create a messaging template for the user's requested topic: "${title}".
The template should be general and polite, leaving placeholders like [이름], [날짜], [시간] in square brackets if specific information is typically needed.

[CRITICAL RULE: Avoid AI-Clichés]
- Keep the tone realistic, warm, and natural.
- Avoid overly dramatic or robotic honorifics.
- Keep it clean and direct.

[Output Rules]
1. Output ONLY the generated template body in Korean.
2. Do NOT write any introduction, explanation, or markdown blocks. Just return the raw text.`;

    const userPrompt = `${formalityNote}\n\n[주제]\n${title}`;

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: '네, 이해했습니다. 해당 주제에 맞는 정중하고 자연스러운 메시지 템플릿을 생성하겠습니다. 설명 없이 템플릿 본문만 출력하겠습니다.' }] }
      ]
    });

    const result = await chat.sendMessage(userPrompt);
    const content = result.response.text().trim();

    res.json({ status: 'success', content });
  } catch (err) {
    console.error('Gemini API error during template generation:', err.message);
    res.status(500).json({
      error: 'AI_ERROR',
      message: '템플릿 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
    });
  }
});


app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
