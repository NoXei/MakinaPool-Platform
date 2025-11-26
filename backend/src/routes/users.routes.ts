import { Router } from 'express';
import usersController from '../controllers/users.controller';
import { authenticateToken, requireAdmin } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, usersController.getAll.bind(usersController));
router.get('/leaderboard', authenticateToken, usersController.getLeaderboard.bind(usersController));
router.get('/blocked', authenticateToken, requireAdmin, usersController.getBlockedUsers.bind(usersController));
router.get('/:id', authenticateToken, usersController.getById.bind(usersController));
router.put('/:id/role', authenticateToken, requireAdmin, usersController.updateRole.bind(usersController));
router.put('/:id/stars', authenticateToken, requireAdmin, usersController.updateStars.bind(usersController));
router.post('/:id/block', authenticateToken, requireAdmin, usersController.blockUser.bind(usersController));
router.post('/:id/unblock', authenticateToken, requireAdmin, usersController.unblockUser.bind(usersController));

export default router;
