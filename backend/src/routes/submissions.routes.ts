import { Router } from 'express';
import submissionsController from '../controllers/submissions.controller';
import { authenticateToken, requireMaster } from '../middlewares/auth';

const router = Router();

// Module-level submissions and validation
router.get('/modules', authenticateToken, requireMaster, submissionsController.getModuleSubmissions.bind(submissionsController));
router.post('/modules/:module_id/validate', authenticateToken, requireMaster, submissionsController.validateModule.bind(submissionsController));

// Project-level submissions and validation (showcase review)
router.get('/projects', authenticateToken, requireMaster, submissionsController.getProjectSubmissions.bind(submissionsController));
router.post('/projects/:project_id/validate', authenticateToken, requireMaster, submissionsController.validateProject.bind(submissionsController));

// Legacy/admin overview
router.get('/', authenticateToken, requireMaster, submissionsController.getAllSubmissions.bind(submissionsController));
router.get('/pending', authenticateToken, requireMaster, submissionsController.getPendingSubmissions.bind(submissionsController));

export default router;
