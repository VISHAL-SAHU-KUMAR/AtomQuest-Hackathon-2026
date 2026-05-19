import { Router } from 'express';
import { assignSharedGoal, auditTrail, createUser, cycleWindows, deleteUser, listUsers, unlockGoals, updateUser } from '../controllers/admin.controller.js';
import { Roles } from '../constants/enums.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, allowRoles(Roles.ADMIN));
adminRouter.get('/users', asyncHandler(listUsers));
adminRouter.post('/users', asyncHandler(createUser));
adminRouter.patch('/users/:id', asyncHandler(updateUser));
adminRouter.delete('/users/:id', asyncHandler(deleteUser));
adminRouter.post('/unlock-goals', asyncHandler(unlockGoals));
adminRouter.post('/shared-goals', asyncHandler(assignSharedGoal));
adminRouter.get('/cycles', asyncHandler(cycleWindows));
adminRouter.put('/cycles', asyncHandler(cycleWindows));
adminRouter.get('/audit-logs', asyncHandler(auditTrail));

