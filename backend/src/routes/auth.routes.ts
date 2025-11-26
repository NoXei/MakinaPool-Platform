import { Router } from 'express';
import authController from '../controllers/auth.controller';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.post('/login/local', authController.loginLocal.bind(authController));
router.get('/login', authController.login.bind(authController));
router.get('/callback', authController.callback.bind(authController));
router.get('/me', authenticateToken, authController.me.bind(authController));
router.post('/complete-first-login', authenticateToken, authController.completeFirstLogin.bind(authController));

export default router;
