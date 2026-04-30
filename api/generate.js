import axios from 'axios';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { prompt, writingType } = req.body;

  if (!prompt || !writingType) {
    return res.status(400).json({ error: 'Missing prompt or writingType' });
  }

  if (!process.env.OPENROUTER_API_KEY) {
    console.error("Missing OPENROUTER_API_KEY environment variable");
    return res.status(500).json({ error: 'Server configuration error.' });
  }

  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: process.env.OPENROUTER_MODEL || "nvidia/nemotron-3-super-120b-a12b:free",
        messages: [
          {
            role: "system",
            content: `You are an expert AI Writing Assistant. The user wants to write a ${writingType}. Provide high-quality, polished, and structured content based on their prompt. Return only the content itself without any conversational filler.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        }
      }
    );

    const generatedText = response.data.choices[0].message.content;
    
    res.status(200).json({ output: generatedText });

  } catch (error) {
    console.error("OpenRouter API Error:", error.response ? error.response.data : error.message);
    res.status(500).json({ error: 'Failed to generate content. Please try again later.' });
  }
}
