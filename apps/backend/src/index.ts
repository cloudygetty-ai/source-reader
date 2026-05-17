import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { repositoryRoutes } from './modules/repository/index.js';
import { filesRoutes } from './modules/files/index.js';
import { searchRoutes } from './modules/search/index.js';
import { symbolsRoutes } from './modules/symbols/index.js';
import { graphRoutes } from './modules/graph/index.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/api/repository', repositoryRoutes);
app.use('/api/files', filesRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/symbols', symbolsRoutes);
app.use('/api/graph', graphRoutes);

// Error handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
