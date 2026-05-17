import { Router } from 'express';
import * as controller from './controller';

const router = Router();

router.post('/', controller.semanticSearch);
router.post('/text', controller.textSearch);

export default router;
