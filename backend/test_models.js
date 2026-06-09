require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function run() {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent("Test");
    console.log("Response for gemini-pro:", result.response.text());
  } catch(e) {
    console.error("Error with gemini-pro:", e.message);
  }
}
run();
