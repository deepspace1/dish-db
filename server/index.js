
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const Dish = require('./models/dish');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

app.get('/api/dishes', async (req, res) => {
  try {
    const dishes = await Dish.find();
    res.json(dishes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/dishes/:id/toggle', async (req, res) => {
  try {
    const dish = await Dish.findByIdAndUpdate(
      req.params.id,
      [{ $set: { isPublished: { $not: '$isPublished' } } }],
      { new: true }
    );
    
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }
    
    io.emit('dishUpdated', dish);
    
    res.json(dish);
  } catch (err) {
    console.error('Toggle error:', err);
    res.status(500).json({ message: err.message });
  }
});

io.on('connection', (socket) => {
  console.log('a user connected');
  socket.on('disconnect', () => {
    console.log('user disconnected');
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
