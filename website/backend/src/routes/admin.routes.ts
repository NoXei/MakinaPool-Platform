import { Router } from 'express';
import adminController from '../controllers/admin.controller';
import { authenticateToken, requireAdmin } from '../middlewares/auth';

const router = Router();

router.get('/whitelist', authenticateToken, requireAdmin, adminController.getWhitelist.bind(adminController));
router.post('/whitelist', authenticateToken, requireAdmin, adminController.addToWhitelist.bind(adminController));
router.post('/whitelist/bulk', authenticateToken, requireAdmin, adminController.addManyToWhitelist.bind(adminController));
router.delete('/whitelist/:id', authenticateToken, requireAdmin, adminController.removeFromWhitelist.bind(adminController));
router.get('/stats', authenticateToken, requireAdmin, adminController.getStats.bind(adminController));

export default router;
