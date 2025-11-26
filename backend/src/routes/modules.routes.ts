import { Router } from 'express';
import { ModulesController } from '../controllers/modules.controller';
import { authenticateToken, requireMaster, requireAdmin } from '../middlewares/auth';

const router = Router();
const modulesController = new ModulesController();

// Get all modules for a project with subscription status
router.get(
  '/projects/:project_id/modules',
  authenticateToken,
  modulesController.getProjectModules.bind(modulesController)
);

// Admin-only: Create a new module for a project
router.post(
  '/projects/:project_id/modules',
  authenticateToken,
  requireAdmin,
  modulesController.createModule.bind(modulesController)
);

// Subscribe to a module
router.post(
  '/modules/:module_id/subscribe',
  authenticateToken,
  modulesController.subscribeToModule.bind(modulesController)
);

// Unsubscribe from a module (12-hour grace period enforced)
router.post(
  '/modules/:module_id/unsubscribe',
  authenticateToken,
  modulesController.unsubscribeFromModule.bind(modulesController)
);

// Submit a module
router.post(
  '/modules/:module_id/submit',
  authenticateToken,
  modulesController.submitModule.bind(modulesController)
);

// File empty submission for a module
router.post(
  '/modules/:module_id/file-empty',
  authenticateToken,
  modulesController.fileEmptySubmission.bind(modulesController)
);

// Admin-only: Force unsubscribe a user from a module
router.delete(
  '/modules/:module_id/subscription/:user_id',
  requireMaster,
  modulesController.forceUnsubscribe.bind(modulesController)
);

// Admin-only: Update module (e.g., edit markdown description)
router.put(
  '/modules/:module_id',
  authenticateToken,
  requireAdmin,
  modulesController.updateModule.bind(modulesController)
);

// Admin-only: Delete a module
router.delete(
  '/modules/:module_id',
  authenticateToken,
  requireAdmin,
  modulesController.deleteModule.bind(modulesController)
);

export default router;
