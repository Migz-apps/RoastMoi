const db = require('../config/db');
const axios = require('axios');

let schemaSynced = false;
let rankingSchemaSynced = false;
async function ensureRoastsColumns() {
  if (schemaSynced) return;
  await db.execute('ALTER TABLE roasts ADD COLUMN IF NOT EXISTS post_type VARCHAR(20) DEFAULT "post"');
  await db.execute('ALTER TABLE roasts ADD COLUMN IF NOT EXISTS media_type VARCHAR(20) DEFAULT "image"');
  await db.execute('ALTER TABLE roasts ADD COLUMN IF NOT EXISTS caption TEXT NULL');
  await db.execute('ALTER TABLE roasts ADD COLUMN IF NOT EXISTS vs_image_url VARCHAR(255) NULL');
  schemaSynced = true;
}

async function ensureUsersRankingColumns() {
  if (rankingSchemaSynced) return;
  await db.execute('ALTER TABLE users ADD COLUMN IF NOT EXISTS country VARCHAR(100) DEFAULT "Unknown"');
  await db.execute('ALTER TABLE users ADD COLUMN IF NOT EXISTS region VARCHAR(100) DEFAULT "Unknown"');
  rankingSchemaSynced = true;
}

exports.createRoast = async (req, res) => {
  const { circleId, isAnonymous, postType = 'post', caption = '' } = req.body;
  const userId = req.user.id;

  const media = req.files?.media?.[0];
  const opponentMedia = req.files?.opponentMedia?.[0];
  if (!media) return res.status(400).json({ message: "No media uploaded" });

  const imageUrl = `/uploads/${media.filename}`;
  const vsImageUrl = opponentMedia ? `/uploads/${opponentMedia.filename}` : null;
  const mediaType = media.mimetype.startsWith('video/') ? 'video' : 'image';

  try {
    await ensureRoastsColumns();

    if (mediaType === 'video') {
      const maxSeconds = 90;
      const duration = Number(req.body.durationSeconds || 0);
      if (duration && duration > maxSeconds) {
        return res.status(400).json({ error: 'Video must be 90 seconds or shorter.' });
      }
    }

    // 1. Call the Python Service (Port 8000) to get the Gemini Roast
    let aiRoastText = '';
    try {
      const pythonResponse = await axios.post(`${process.env.PYTHON_SERVICE_URL}/generate-roast`, {
        image_path: media.path,
        user_context: isAnonymous ? "an anonymous ghost" : req.user.username,
        caption,
        post_type: postType
      });
      aiRoastText = pythonResponse.data.roast;
    } catch (aiError) {
      aiRoastText = `Opening roast: ${req.user.username}, the timeline is not ready for this ${postType}.`;
      console.error('AI Bridge warning:', aiError.message);
    }

    // 2. Save to MySQL
    await db.execute(
      `INSERT INTO roasts (user_id, circle_id, image_url, roast_text, is_anonymous, post_type, media_type, caption, vs_image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, circleId || null, imageUrl, aiRoastText, isAnonymous === 'true', postType, mediaType, caption || null, vsImageUrl]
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
    await ensureRoastsColumns();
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

exports.getRankings = async (req, res) => {
  try {
    await ensureRoastsColumns();
    await ensureUsersRankingColumns();

    const scope = (req.query.scope || 'country').toLowerCase();
    const country = req.query.country || 'Unknown';
    const region = req.query.region || 'Unknown';

    let whereClause = '';
    const params = [];

    if (scope === 'country') {
      whereClause = 'WHERE u.country = ?';
      params.push(country);
    } else if (scope === 'region') {
      whereClause = 'WHERE u.region = ?';
      params.push(region);
    }

    const [rows] = await db.execute(
      `SELECT 
        u.id,
        u.username,
        u.country,
        u.region,
        COUNT(r.id) AS post_count,
        SUM(CASE WHEN r.post_type = 'vs' THEN 1 ELSE 0 END) AS vs_count,
        SUM(CASE WHEN r.media_type = 'video' THEN 1 ELSE 0 END) AS video_count,
        ROUND(
          (COUNT(r.id) * 8) +
          (SUM(CASE WHEN r.post_type = 'vs' THEN 1 ELSE 0 END) * 10) +
          (SUM(CASE WHEN r.media_type = 'video' THEN 1 ELSE 0 END) * 6) +
          (COUNT(DISTINCT DATE(r.created_at)) * 2),
          1
        ) AS roast_score
      FROM users u
      LEFT JOIN roasts r ON r.user_id = u.id
      ${whereClause}
      GROUP BY u.id, u.username, u.country, u.region
      ORDER BY roast_score DESC, post_count DESC
      LIMIT 100`,
      params
    );

    const ranked = rows.map((row, index) => ({
      rank: index + 1,
      username: row.username,
      roastScore: Number(row.roast_score || 0),
      country: row.country,
      region: row.region,
      stats: {
        posts: Number(row.post_count || 0),
        vs: Number(row.vs_count || 0),
        videos: Number(row.video_count || 0),
      },
    }));

    res.json({ scope, rankings: ranked });
  } catch (err) {
    console.error('Ranking error:', err.message);
    res.status(500).json({ error: 'Unable to compute rankings.' });
  }
};