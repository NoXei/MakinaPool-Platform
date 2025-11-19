import { Router } from 'express';
import submissionsController from '../controllers/submissions.controller';
import { authenticateToken, requireMaster } from '../middlewares/auth';

const router = Router();

router.post('/', authenticateToken, submissionsController.submit.bind(submissionsController));
router.get('/my', authenticateToken, submissionsController.getMySubmissions.bind(submissionsController));
router.get('/', authenticateToken, requireMaster, submissionsController.getAllSubmissions.bind(submissionsController));
router.get('/pending', authenticateToken, requireMaster, submissionsController.getPendingSubmissions.bind(submissionsController));
router.post('/:id/validate', authenticateToken, requireMaster, submissionsController.validate.bind(submissionsController));
router.post('/:id/reject', authenticateToken, requireMaster, submissionsController.reject.bind(submissionsController));

export default router;
