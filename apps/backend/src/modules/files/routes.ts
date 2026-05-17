import { Router } from 'express';
import * as controller from './controller';

const router = Router();

router.get('/:id', controller.getFileById);
router.get('/repo/:repoId', controller.listFiles);

export default router;
