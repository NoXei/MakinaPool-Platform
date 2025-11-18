import { Router } from 'express';
import projectsController from '../controllers/projects.controller';
import { authenticateToken, requireAdmin } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, projectsController.getAll.bind(projectsController));
router.get('/:id', authenticateToken, projectsController.getById.bind(projectsController));
router.post('/', authenticateToken, requireAdmin, projectsController.create.bind(projectsController));
router.put('/:id', authenticateToken, requireAdmin, projectsController.update.bind(projectsController));
router.delete('/:id', authenticateToken, requireAdmin, projectsController.delete.bind(projectsController));

export default router;
