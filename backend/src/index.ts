import dotenv from 'dotenv';

// Load environment variables FIRST
dotenv.config();

import express from 'express';
import cors from 'cors';
import domainsRouter from './api/routes/domains';
import visibilityRouter from './api/routes/visibility';
import costsRouter from './api/routes/costs';
import realWorldVisibilityRouter from './api/routes/real-world-visibility';
import crawlRouter from './api/routes/crawl';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/domains', domainsRouter);
app.use('/api/visibility', visibilityRouter);
app.use('/api/costs', costsRouter);
app.use('/api/real-world-visibility', realWorldVisibilityRouter);
app.use('/api/crawl', crawlRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`API: http://localhost:${PORT}/api/domains`);
  console.log(`Visibility: http://localhost:${PORT}/api/visibility/check-all`);
});

import debugRouter from './api/routes/debug';
app.use('/api/debug', debugRouter);
