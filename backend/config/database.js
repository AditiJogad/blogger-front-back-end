const mongoose = require('mongoose');
const env = require('./env');

const connectDatabase = async () => {
  mongoose.set('strictQuery', true);

  let connection;

  try {
    connection = await mongoose.connect(env.mongoUri, {
      autoIndex: env.nodeEnv !== 'production',
      serverSelectionTimeoutMS: 5000,
    });
  } catch (error) {
    if (error.message.includes('ECONNREFUSED')) {
      throw new Error(
        `MongoDB is not running at ${env.mongoUri}. Start MongoDB locally, run "npm run db:up" from the project root if Docker is installed, or set MONGODB_URI to a MongoDB Atlas connection string.`,
      );
    }

    throw error;
  }

  console.log(`MongoDB connected: ${connection.connection.host}`);
  return connection;
};

module.exports = { connectDatabase };
