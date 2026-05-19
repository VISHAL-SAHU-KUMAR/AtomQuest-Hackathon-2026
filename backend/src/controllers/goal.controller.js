import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { GoalStatus, Roles } from '../constants/enums.js';
import { auditLog } from '../services/audit.service.js';
import { sendNotification } from '../services/mail.service.js';
import { isWindowOpen } from '../services/window.service.js';
import { ApiError } from '../utils/ApiError.js';
import { requireFields } from '../utils/validators.js';

const editableStatuses = [GoalStatus.DRAFT, GoalStatus.RETURNED];

async function validateGoalSheet(employeeId, excludingGoalId) {
  const goals = await prisma.goal.findMany({
    where: {
      employeeId,
      id: excludingGoalId ? { not: excludingGoalId } : undefined,
      status: { in: editableStatuses },
    },
  });

  if (goals.length >= 8 && !excludingGoalId) {
    throw new ApiError(400, 'Maximum 8 goals are allowed.');
  }

  const total = goals.reduce((sum, goal) => sum + Number(goal.weightage), 0);
  return total;
}

export async function listGoals(req, res) {
  const where =
    req.user.role === Roles.EMPLOYEE
      ? { employeeId: req.user.id }
      : req.user.role === Roles.MANAGER
        ? { employee: { managerId: req.user.id } }
        : {};

  const goals = await prisma.goal.findMany({
    where,
    include: { employee: { select: { id: true, name: true, email: true, department: true } }, checkIns: true, sharedGoal: true },
    orderBy: [{ employee: { name: 'asc' } }, { createdAt: 'desc' }],
  });

  res.json({ goals });
}

export async function createGoal(req, res) {
  if (!isWindowOpen('GOAL_SETTING')) {
    throw new ApiError(403, 'Goal setting window is closed.');
  }

  requireFields(req.body, ['title', 'description', 'thrustArea', 'uomType', 'target', 'weightage']);
  const weightage = new Prisma.Decimal(req.body.weightage);

  if (Number(weightage) < 10) throw new ApiError(400, 'Minimum weightage per goal is 10%.');

  const existingTotal = await validateGoalSheet(req.user.id);
  if (existingTotal + Number(weightage) > 100) {
    throw new ApiError(400, 'Total draft goal weightage cannot exceed 100%.');
  }

  const goal = await prisma.goal.create({
    data: {
      employeeId: req.user.id,
      title: req.body.title,
      description: req.body.description,
      thrustArea: req.body.thrustArea,
      uomType: req.body.uomType,
      target: String(req.body.target),
      deadline: req.body.deadline ? new Date(req.body.deadline) : undefined,
      weightage,
    },
  });

  await auditLog({ userId: req.user.id, action: 'CREATE_GOAL', entityType: 'Goal', entityId: goal.id, newValue: goal });
  res.status(201).json({ goal });
}

export async function updateGoal(req, res) {
  const goal = await prisma.goal.findUnique({ where: { id: req.params.id }, include: { sharedGoal: true } });
  if (!goal) throw new ApiError(404, 'Goal not found.');

  const isOwner = goal.employeeId === req.user.id;
  const isManagerOfOwner =
    req.user.role === Roles.MANAGER &&
    (await prisma.user.count({ where: { id: goal.employeeId, managerId: req.user.id } })) === 1;

  if (!isOwner && !isManagerOfOwner && req.user.role !== Roles.ADMIN) {
    throw new ApiError(403, 'You cannot update this goal.');
  }

  if (goal.locked && req.user.role !== Roles.ADMIN) {
    throw new ApiError(423, 'Goal is locked.');
  }

  const managerAllowed = isManagerOfOwner ? ['target', 'weightage'] : [];
  const sharedOwnerAllowed = goal.sharedGoalId ? ['weightage'] : ['title', 'description', 'thrustArea', 'uomType', 'target', 'deadline', 'weightage'];
  const allowed = req.user.role === Roles.ADMIN ? Object.keys(req.body) : isManagerOfOwner ? managerAllowed : sharedOwnerAllowed;

  const data = {};
  for (const field of allowed) {
    if (req.body[field] !== undefined) data[field] = field === 'deadline' ? new Date(req.body[field]) : req.body[field];
  }

  if (data.weightage !== undefined && Number(data.weightage) < 10) {
    throw new ApiError(400, 'Minimum weightage per goal is 10%.');
  }

  const updated = await prisma.goal.update({ where: { id: goal.id }, data });
  await auditLog({ userId: req.user.id, action: 'UPDATE_GOAL', entityType: 'Goal', entityId: goal.id, oldValue: goal, newValue: updated });

  res.json({ goal: updated });
}

export async function submitGoals(req, res) {
  if (!isWindowOpen('GOAL_SETTING')) {
    throw new ApiError(403, 'Goal setting window is closed.');
  }

  const goals = await prisma.goal.findMany({
    where: { employeeId: req.user.id, status: { in: editableStatuses } },
    include: { employee: { include: { manager: true } } },
  });

  const totalWeightage = goals.reduce((sum, goal) => sum + Number(goal.weightage), 0);
  if (!goals.length || totalWeightage !== 100) {
    throw new ApiError(400, 'Goal sheet total weightage must equal 100%.');
  }

  await prisma.goal.updateMany({
    where: { employeeId: req.user.id, status: { in: editableStatuses } },
    data: { status: GoalStatus.SUBMITTED },
  });

  await auditLog({ userId: req.user.id, action: 'SUBMIT_GOALS', entityType: 'GoalSheet', entityId: req.user.id, newValue: { totalWeightage } });
  await sendNotification({
    to: goals[0]?.employee?.manager?.email,
    subject: 'Goal sheet submitted',
    text: `${req.user.name} submitted goals for review.`,
  });

  res.json({ message: 'Goals submitted to manager.' });
}

export async function reviewGoalSheet(req, res) {
  requireFields(req.body, ['employeeId', 'decision']);

  const employee = await prisma.user.findUnique({ where: { id: req.body.employeeId } });
  if (!employee) throw new ApiError(404, 'Employee not found.');
  if (req.user.role === Roles.MANAGER && employee.managerId !== req.user.id) {
    throw new ApiError(403, 'Employee is not in your team.');
  }

  const nextStatus = req.body.decision === 'APPROVE' ? GoalStatus.APPROVED : GoalStatus.RETURNED;
  const locked = nextStatus === GoalStatus.APPROVED;

  await prisma.goal.updateMany({
    where: { employeeId: employee.id, status: GoalStatus.SUBMITTED },
    data: { status: nextStatus, locked },
  });

  await auditLog({
    userId: req.user.id,
    action: `${req.body.decision}_GOALS`,
    entityType: 'GoalSheet',
    entityId: employee.id,
    newValue: { comments: req.body.comments, locked },
  });

  await sendNotification({
    to: employee.email,
    subject: `Goals ${nextStatus.toLowerCase()}`,
    text: req.body.comments || `Your goals were ${nextStatus.toLowerCase()}.`,
  });

  res.json({ message: `Goal sheet ${nextStatus.toLowerCase()}.` });
}

export async function teamSummary(req, res) {
  const employees = await prisma.user.findMany({
    where: req.user.role === Roles.MANAGER ? { managerId: req.user.id } : {},
    include: { goals: true },
  });

  const summary = employees.map((employee) => {
    const approved = employee.goals.filter((goal) => goal.status === GoalStatus.APPROVED).length;
    const pending = employee.goals.filter((goal) => goal.status === GoalStatus.SUBMITTED).length;
    return {
      employeeId: employee.id,
      name: employee.name,
      department: employee.department,
      totalGoals: employee.goals.length,
      approved,
      pending,
      completion: employee.goals.length ? Math.round((approved / employee.goals.length) * 100) : 0,
    };
  });

  res.json({ summary });
}

