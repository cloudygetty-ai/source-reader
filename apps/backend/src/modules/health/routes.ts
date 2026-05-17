import { Router } from 'express';
import * as controller from './controller';

const router = Router();

router.get('/health', controller.healthCheck);
router.get('/health/ready', controller.readinessCheck);
router.get('/health/live', controller.livenessCheck);

export default router;
