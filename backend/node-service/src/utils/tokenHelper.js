const jwt = require('jsonwebtoken');
exports.generateTokens = (user) => ({
  accessToken:  jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET,  { expiresIn: '15m' }),
  refreshToken: jwt.sign({ id: user.id },                         process.env.REFRESH_SECRET, { expiresIn: '7d' }),
});