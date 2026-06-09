const { insertEvaluation } = require('../db/database');
const { GoogleGenerativeAI } = require('@google/generative-ai');

require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.evaluateCode = async (req, res) => {
  const { localCode, remoteCode, filename } = req.body;

  if (!localCode) {
    return res.status(400).json({ error: 'Se requiere el contenido del archivo local.' });
  }

  try {
    const prompt = `Eres un auditor experto en ciberseguridad y calidad de código.
Analiza el siguiente código fuente del archivo '${filename}'.
Busca vulnerabilidades (ej. secretos expuestos, inyección SQL, uso inseguro de APIs), código muerto o anti-patrones severos.
Si el código está seguro y no tiene problemas graves, devuelve el estado "PASS".
Si encuentras fallos, devuelve el estado "FAIL".

DEBES responder ÚNICAMENTE con un objeto JSON estricto con el siguiente esquema, sin markdown adicional:
{
  "status": "PASS" o "FAIL",
  "rootCause": "Descripción breve del fallo o null si es PASS",
  "affectedLines": [lista de números de línea enteros si aplica, o arreglo vacío],
  "suggestions": "El bloque de código corregido como string, o null"
}

Código a analizar:
\`\`\`
${localCode}
\`\`\`
`;

    const selectedModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
    const model = genAI.getGenerativeModel({
      model: selectedModel,
      generationConfig: {
        responseMimeType: 'application/json',
      }
    });

    const response = await model.generateContent(prompt);
    const resultText = response.response.text();
    const parsedResult = JSON.parse(resultText);

    // Registrar en BD
    const rootCauseLog = parsedResult.rootCause || '';
    await insertEvaluation('admin_user', filename, parsedResult.status, rootCauseLog);

    return res.json(parsedResult);

  } catch (error) {
    console.error('Error in AI evaluation:', error);
    res.status(500).json({ error: 'Fallo al evaluar el código con IA', details: error.message });
  }
};
