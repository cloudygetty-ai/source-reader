import { Request, Response } from 'express';
import { getFile, listFilesByRepo } from '../../core/storage';

export async function getFileById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const file = await getFile(id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.json(file);
  } catch (error: any) {
    console.error('Get file error:', error);
    res.status(500).json({ error: 'Failed to fetch file' });
  }
}

export async function listFiles(req: Request, res: Response) {
  try {
    const { repoId } = req.params;
    const files = await listFilesByRepo(repoId);

    res.json(files);
  } catch (error: any) {
    console.error('List files error:', error);
    res.status(500).json({ error: 'Failed to list files' });
  }
}
