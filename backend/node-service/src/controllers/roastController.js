const db = require('../config/db');
const axios = require('axios');

exports.createRoast = async (req, res) => {
  const { circleId, isAnonymous } = req.body;
  const userId = req.user.id;
  
  if (!req.file) return res.status(400).json({ message: "No image uploaded" });

  const imageUrl = `/uploads/${req.file.filename}`;

  try {
    // 1. Call the Python Service (Port 8000) to get the Gemini Roast
    const pythonResponse = await axios.post(`${process.env.PYTHON_SERVICE_URL}/generate-roast`, {
      image_path: req.file.path,
      user_context: isAnonymous ? "an anonymous ghost" : req.user.username
    });

    const aiRoastText = pythonResponse.data.roast;

    // 2. Save to MySQL
    await db.execute(
      'INSERT INTO roasts (user_id, circle_id, image_url, roast_text, is_anonymous) VALUES (?, ?, ?, ?, ?)',
      [userId, circleId || null, imageUrl, aiRoastText, isAnonymous === 'true']
    );

    res.status(201).json({ 
      message: "Roast successful!", 
      roast: aiRoastText,
      image: imageUrl 
    });
  } catch (err) {
    console.error("AI Bridge Error:", err.message);
    res.status(500).json({ error: "The AI is currently too offended to respond." });
  }
};

exports.getFeed = async (req, res) => {
  try {
    const [roasts] = await db.execute(
      `SELECT r.*, u.username FROM roasts r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.circle_id IS NULL 
       ORDER BY r.created_at DESC`
    );
    res.json(roasts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};