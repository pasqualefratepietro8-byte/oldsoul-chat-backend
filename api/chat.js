export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).send("Use POST");

  const { question } = req.body || {};
  const userQuestion = String(question || "").trim();
  if (!userQuestion) return res.status(400).json({ answer: "Scrivi una domanda." });

  const KB_TEXT = process.env.KB_TEXT || "";
  if (!KB_TEXT.trim()) {
    return res.status(500).json({ answer: "KB non configurata." });
  }

  const prompt = `Sei l’assistente clienti di OldSoul.
Usa SOLO le informazioni nella base di conoscenza.

BASE DI CONOSCENZA:
${KB_TEXT}

DOMANDA:
${userQuestion}`;

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-5.1-mini",
      input: prompt,
      temperature: 0.2
    })
  });

  const data = await response.json();
  return res.status(200).json({
    answer: data.output_text || "Non ho trovato una risposta."
  });
}
