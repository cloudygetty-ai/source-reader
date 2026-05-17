import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const file = await prisma.file.findUnique({
      where: { id },
      select: {
        id: true,
        path: true,
        language: true,
        content: true,
        astJson: true,
      },
    });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.json(file);
  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({ error: 'Failed to fetch file' });
  }
});

router.get('/repo/:repoId', async (req, res) => {
  try {
    const { repoId } = req.params;
    const files = await prisma.file.findMany({
      where: { repositoryId: repoId },
      select: {
        id: true,
        path: true,
        language: true,
      },
      orderBy: { path: 'asc' },
    });

    res.json(files);
  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({ error: 'Failed to list files' });
  }
});

export default router;
