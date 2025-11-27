const mongoose = require('mongoose');
const Dish = require('./models/dish');
const data = require('./data.json');

const MONGO_URI = process.env.MONGO_URI;

const seedDatabase = async () => {
  try {
    mongoose.set('strictQuery', false);
    
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected for seeding');
    
    await Dish.deleteMany({});
    console.log('Cleared existing dishes');
    
    await Dish.insertMany(data);
    console.log('Seeded database with initial data');
    
  } catch (err) {
    console.error('Connection Error:', err);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  }
};

seedDatabase();