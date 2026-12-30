require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const categoriesRouter = require('./routes/categories'); // <-- NOU
const recipesRouter = require('./routes/recipes');       // <-- NOU

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware-uri de bază
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Rută de verificare (health check)
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', app: 'CookPlan API' });
});

// Rutele aplicației
app.use('/api/categories', categoriesRouter); // <-- NOU
app.use('/api/recipes', recipesRouter);       // <-- NOU

// Middleware pentru rute inexistente (404) — întotdeauna DUPĂ toate rutele
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta nu există.' });
});

// Middleware global pentru erori — recunoscut de Express după cei 4 parametri
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Eroare internă a serverului.' });
});

app.listen(PORT, () => {
  console.log(`CookPlan API rulează pe http://localhost:${PORT}`);
});