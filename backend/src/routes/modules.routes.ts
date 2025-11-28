import { Router } from 'express';
import { ModulesController } from '../controllers/modules.controller';
import { authenticateToken, requireMaster, requireAdmin, requireNonVisitor } from '../middlewares/auth';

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

// Subscribe to a module (visitors cannot subscribe)
router.post(
  '/modules/:module_id/subscribe',
  authenticateToken,
  requireNonVisitor,
  modulesController.subscribeToModule.bind(modulesController)
);

// Unsubscribe from a module (visitors cannot unsubscribe)
router.post(
  '/modules/:module_id/unsubscribe',
  authenticateToken,
  requireNonVisitor,
  modulesController.unsubscribeFromModule.bind(modulesController)
);

// Submit a module (visitors cannot submit)
router.post(
  '/modules/:module_id/submit',
  authenticateToken,
  requireNonVisitor,
  modulesController.submitModule.bind(modulesController)
);

// Admin-only: Force unsubscribe a user from a module
router.delete(
  '/modules/:module_id/subscription/:user_id',
  authenticateToken,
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
