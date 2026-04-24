const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');

const env = require('./config/env');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');

const app = express();

app.use(helmet());
app.use(cors({ origin: env.corsOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'Blogger API',
    message: 'Backend is running. Use /health for status or the documented API routes.',
    routes: {
      health: '/health',
      users: '/users',
      authors: '/author',
      categories: '/category',
      posts: '/post',
      comments: '/comment',
    },
  });
});

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'Blogger API', timestamp: new Date().toISOString() });
});

app.use(routes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
