import { Router } from 'express';
import { dashboard, exportAchievements } from '../controllers/report.controller.js';
import { Roles } from '../constants/enums.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const reportRouter = Router();

reportRouter.use(requireAuth, allowRoles(Roles.MANAGER, Roles.ADMIN));
reportRouter.get('/dashboard', asyncHandler(dashboard));
reportRouter.get('/achievements.csv', asyncHandler(exportAchievements));

