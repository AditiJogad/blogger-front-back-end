require('dotenv').config();

const getRequiredValue = (key, fallback) => {
  const value = process.env[key] || fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  mongoUri: getRequiredValue('MONGODB_URI', 'mongodb://127.0.0.1:27017/dbblog'),
  jwtSecret: getRequiredValue('JWT_SECRET', 'replace-this-secret'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3001',
};
