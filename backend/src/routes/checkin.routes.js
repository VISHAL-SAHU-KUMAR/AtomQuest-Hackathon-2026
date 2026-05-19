import { Router } from 'express';
import { addManagerComment, listCheckIns, upsertCheckIn } from '../controllers/checkin.controller.js';
import { Roles } from '../constants/enums.js';
import { allowRoles, requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const checkInRouter = Router();

checkInRouter.use(requireAuth);
checkInRouter.get('/', asyncHandler(listCheckIns));
checkInRouter.post('/', allowRoles(Roles.EMPLOYEE), asyncHandler(upsertCheckIn));
checkInRouter.patch('/:id/comment', allowRoles(Roles.MANAGER, Roles.ADMIN), asyncHandler(addManagerComment));

