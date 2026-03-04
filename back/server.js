const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/states', require('./routes/states'));
app.use('/api/places', require('./routes/places'));
app.use('/api/hotels', require('./routes/hotels'));
app.use('/api/restaurants', require('./routes/restaurants'));
app.use('/api/itinerary', require('./routes/itinerary'));

app.get('/', (req, res) => {
  res.json({ message: 'India Tourism API is running 🇮🇳' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
