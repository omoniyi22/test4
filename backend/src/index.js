const express = require('express');
const morgan = require('morgan');
const itemsRouter = require('./routes/items');
const statsRouter = require('./routes/stats');
const cors = require('cors');
const { notFound } = require('./middleware/errorHandler');

const app = express();
const port = process.env.PORT || 3001;

// allow frontend requests
app.use(cors());

// normal middlewares
app.use(express.json());
app.use(morgan('dev'));

// ROUTES MUST COME BEFORE 404
app.use('/api/items', itemsRouter);
app.use('/api/stats', statsRouter);

// 404 handler (after all routes)
app.use('*', notFound);

app.listen(port, () =>
  console.log('Backend running on http://localhost:' + port)
);

module.exports = app; 