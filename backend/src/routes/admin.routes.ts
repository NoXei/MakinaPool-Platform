import { Router } from 'express';
import adminController from '../controllers/admin.controller';
import usersController from '../controllers/users.controller';
import { authenticateToken, requireAdmin } from '../middlewares/auth';

const router = Router();

router.get('/users', authenticateToken, requireAdmin, usersController.getAll.bind(usersController));
router.put('/users/:id/role', authenticateToken, requireAdmin, usersController.updateRole.bind(usersController));
router.get('/whitelist', authenticateToken, requireAdmin, adminController.getWhitelist.bind(adminController));
router.post('/whitelist', authenticateToken, requireAdmin, adminController.addToWhitelist.bind(adminController));
router.post('/whitelist/bulk', authenticateToken, requireAdmin, adminController.addManyToWhitelist.bind(adminController));
router.delete('/whitelist/:id', authenticateToken, requireAdmin, adminController.removeFromWhitelist.bind(adminController));
router.get('/stats', authenticateToken, requireAdmin, adminController.getStats.bind(adminController));

export default router;
