import 'dotenv/config';
export const env = {
  port: process.env.PORT || 5000,
  mongo: process.env.MONGO_URI,
  secret: process.env.JWT_SECRET,
  client: process.env.CLIENT_URL || 'http://localhost:5173',
};
