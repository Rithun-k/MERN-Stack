const logger = require("../config/logger");

const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message.",
      });
    }

    if (message.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message must be under 2000 characters.",
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: "Gemini API key is not configured.",
      });
    }

    // Load Google's ES module SDK inside CommonJS backend
    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message.trim(),
      config: {
        systemInstruction:
          "You are SplitSmart AI Assistant. Help users understand group expenses, bill splitting, budgeting, and settlements. Give simple, friendly and clear answers.",
      },
    });

    res.status(200).json({
      success: true,
      provider: "Google Gemini",
      reply: response.text || "Sorry, I could not generate a response.",
    });
  } catch (error) {
    logger.error("Gemini AI Error:", { error: error.message });

    res.status(500).json({
      success: false,
      message: "Unable to get an AI response. Please try again.",
    });
  }
};

module.exports = { chatWithAI };
