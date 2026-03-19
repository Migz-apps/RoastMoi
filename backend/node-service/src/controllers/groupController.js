const db = require('../config/db');

exports.createGroup = async (req, res) => {
  const { name, isPrivate } = req.body;
  const creatorId = req.user.id;
  const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

  try {
    const [result] = await db.execute(
      'INSERT INTO circles (name, creator_id, is_private, invite_code) VALUES (?, ?, ?, ?)',
      [name, creatorId, isPrivate, inviteCode]
    );
    
    // Auto-join the creator to the group
    await db.execute(
      'INSERT INTO circle_members (user_id, circle_id) VALUES (?, ?)',
      [creatorId, result.insertId]
    );

    res.status(201).json({ message: "Circle created!", inviteCode, groupId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyGroups = async (req, res) => {
  try {
    const [groups] = await db.execute(
      `SELECT c.* FROM circles c 
       JOIN circle_members cm ON c.id = cm.circle_id 
       WHERE cm.user_id = ?`, 
      [req.user.id]
    );
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};