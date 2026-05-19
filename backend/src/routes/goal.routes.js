import { Router } from 'express';
import { createGoal, listGoals, reviewGoalSheet, submitGoals, teamSummary, updateGoal } from '../controllers/goal.controller.js';
import { Roles } from '../constants/enums.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const goalRouter = Router();

goalRouter.use(requireAuth);
goalRouter.get('/', asyncHandler(listGoals));
goalRouter.post('/', allowRoles(Roles.EMPLOYEE), asyncHandler(createGoal));
goalRouter.patch('/:id', asyncHandler(updateGoal));
goalRouter.post('/submit', allowRoles(Roles.EMPLOYEE), asyncHandler(submitGoals));
goalRouter.post('/review', allowRoles(Roles.MANAGER, Roles.ADMIN), asyncHandler(reviewGoalSheet));
goalRouter.get('/analytics/team', allowRoles(Roles.MANAGER, Roles.ADMIN), asyncHandler(teamSummary));

