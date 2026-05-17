import { Router } from 'express';
import * as controller from './controller';

const router = Router();

router.get('/:repositoryId', controller.getRepositoryGraph);
router.get('/:repositoryId/critical-path', controller.getCriticalPath);

export default router;
