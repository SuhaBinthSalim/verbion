import dotenv from 'dotenv';
dotenv.config(); 
import mongoose from 'mongoose';
import app from './app.js';




mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(console.error);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});

