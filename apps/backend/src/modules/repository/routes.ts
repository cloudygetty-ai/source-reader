import { Router } from 'express';
import * as controller from './controller';

const router = Router();

router.post('/clone', controller.cloneRepository);
router.get('/:id', controller.getRepositoryStatus);
router.get('/:id/analyze', controller.analyzeRepository);

export default router;
