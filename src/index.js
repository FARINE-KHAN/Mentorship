const express = require('express');
const cors = require('cors');
const { connect } = require('./database/connection');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const lessonRoutes = require('./routes/lessonRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const llmRoutes = require('./routes/llmRoutes');
const config = require('./config');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/students', studentRoutes);
app.use('/lessons', lessonRoutes);
app.use('/sessions', sessionRoutes);
app.use('/bookings', bookingRoutes);
app.use('/llm', llmRoutes);

app.get('/health', (req, res) => res.json({ ok: true }));

app.use(errorHandler);

connect().then(() => {
  app.listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });
}).catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
