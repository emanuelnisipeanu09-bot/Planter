const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const upload = multer({ dest: "uploads/" });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);

exports.getAnalyze = (req, res) => {
  res.render("analyze");
};

exports.postAnalyze = [
  upload.single("plantImage"),
  async (req, res) => {
    try {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "plant-analysis",
      });

      const imageResponse = await fetch(result.secure_url);
      const imageBuffer = await imageResponse.arrayBuffer();
      const base64Image = Buffer.from(imageBuffer).toString("base64");

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: [
          {
            text: `
            Analyze this plant image and return ONLY a valid JSON object.
            The JSON must contain these fields:
            { "plant": string | null, "health_summary": string, "diseases": [ { "name": string, "confidence": number } ], "causes": [string], "recommendations": [string], "score": number }
            Be concise and return only the JSON object with no additional text.
          `,
          },
          {
            inlineData: {
              mimeType: req.file.mimetype,
              data: base64Image,
            },
          },
        ],
      });

      let analysisObj = null;
      const raw = response.text;
      try {
        analysisObj = JSON.parse(raw);
      } catch (err) {
        const match = raw.match(/\{[\s\S]*\}/);
        if (match) {
          try {
            analysisObj = JSON.parse(match[0]);
          } catch (err2) {
            analysisObj = { raw: raw };
          }
        } else {
          analysisObj = { raw: raw };
        }
      }

      res.json({
        success: true,
        image: result.secure_url,
        analysis: analysisObj,
        score:
          analysisObj && typeof analysisObj.score === "number"
            ? analysisObj.score
            : null,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: error.message });
    }
  },
];
