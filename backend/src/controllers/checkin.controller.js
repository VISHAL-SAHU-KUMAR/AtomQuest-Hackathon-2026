import { prisma } from '../config/prisma.js';
import { Quarters, Roles } from '../constants/enums.js';
import { auditLog } from '../services/audit.service.js';
import { calculateProgress } from '../services/progress.service.js';
import { isWindowOpen } from '../services/window.service.js';
import { ApiError } from '../utils/ApiError.js';
import { requireFields } from '../utils/validators.js';

export async function upsertCheckIn(req, res) {
  requireFields(req.body, ['goalId', 'quarter', 'achievement', 'status']);
  if (!Quarters.includes(req.body.quarter)) throw new ApiError(400, 'Invalid quarter.');
  if (!isWindowOpen(req.body.quarter)) throw new ApiError(403, `${req.body.quarter} check-in window is closed.`);

  const goal = await prisma.goal.findUnique({ where: { id: req.body.goalId }, include: { employee: true } });
  if (!goal) throw new ApiError(404, 'Goal not found.');
  if (goal.employeeId !== req.user.id) throw new ApiError(403, 'You can only update your own achievements.');

  const progressScore = calculateProgress({
    uomType: goal.uomType,
    target: goal.target,
    achievement: req.body.achievement,
    deadline: goal.deadline,
    completionDate: req.body.completionDate,
  });

  const old = await prisma.checkIn.findUnique({
    where: { goalId_quarter: { goalId: goal.id, quarter: req.body.quarter } },
  });

  const checkIn = await prisma.checkIn.upsert({
    where: { goalId_quarter: { goalId: goal.id, quarter: req.body.quarter } },
    update: {
      achievement: String(req.body.achievement),
      completionDate: req.body.completionDate ? new Date(req.body.completionDate) : undefined,
      status: req.body.status,
      progressScore,
    },
    create: {
      goalId: goal.id,
      quarter: req.body.quarter,
      achievement: String(req.body.achievement),
      completionDate: req.body.completionDate ? new Date(req.body.completionDate) : undefined,
      status: req.body.status,
      progressScore,
    },
  });

  await auditLog({ userId: req.user.id, action: 'UPSERT_CHECK_IN', entityType: 'CheckIn', entityId: checkIn.id, oldValue: old, newValue: checkIn });
  res.json({ checkIn });
}

export async function addManagerComment(req, res) {
  requireFields(req.body, ['comment']);

  const checkIn = await prisma.checkIn.findUnique({
    where: { id: req.params.id },
    include: { goal: { include: { employee: true } } },
  });

  if (!checkIn) throw new ApiError(404, 'Check-in not found.');
  if (req.user.role === Roles.MANAGER && checkIn.goal.employee.managerId !== req.user.id) {
    throw new ApiError(403, 'Employee is not in your team.');
  }

  const updated = await prisma.checkIn.update({
    where: { id: checkIn.id },
    data: { managerComment: req.body.comment },
  });

  await auditLog({ userId: req.user.id, action: 'ADD_MANAGER_COMMENT', entityType: 'CheckIn', entityId: checkIn.id, oldValue: checkIn, newValue: updated });
  res.json({ checkIn: updated });
}

export async function listCheckIns(req, res) {
  const checkIns = await prisma.checkIn.findMany({
    where:
      req.user.role === Roles.EMPLOYEE
        ? { goal: { employeeId: req.user.id } }
        : req.user.role === Roles.MANAGER
          ? { goal: { employee: { managerId: req.user.id } } }
          : {},
    include: { goal: { include: { employee: { select: { id: true, name: true, department: true } } } } },
    orderBy: { updatedAt: 'desc' },
  });

  res.json({ checkIns });
}

