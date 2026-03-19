const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const token = req.cookies.accessToken;

  if (!token) {
    return res.status(401).json({ message: "Session expired. Please log back in." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    // If access token is expired, frontend should ideally call a refresh endpoint
    // For now, we force a re-login for security
    res.status(401).json({ message: "Invalid session." });
  }
};