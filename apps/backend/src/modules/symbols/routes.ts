import { Router } from 'express';
import * as controller from './controller';

const router = Router();

router.get('/file/:fileId', controller.getSymbolsInFile);
router.get('/:symbolId/references', controller.getSymbolReferences);
router.get('/:symbolId/call-graph', controller.getCallGraph);
router.get('/:symbolId/inheritance', controller.getInheritanceChain);
router.get('/repo/:repositoryId/find', controller.findSymbolByName);

export default router;
