import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { auditLog } from '../services/audit.service.js';
import { ApiError } from '../utils/ApiError.js';
import { assertEmail, requireFields } from '../utils/validators.js';

export async function listUsers(_req, res) {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, department: true, managerId: true, manager: { select: { name: true } } },
    orderBy: { name: 'asc' },
  });

  res.json({ users });
}

export async function createUser(req, res) {
  requireFields(req.body, ['name', 'email', 'password', 'role']);
  assertEmail(req.body.email);

  const user = await prisma.user.create({
    data: {
      name: req.body.name,
      email: req.body.email,
      password: await bcrypt.hash(req.body.password, 12),
      role: req.body.role,
      department: req.body.department || 'General',
      managerId: req.body.managerId || null,
    },
    select: { id: true, name: true, email: true, role: true, department: true, managerId: true },
  });

  await auditLog({ userId: req.user.id, action: 'CREATE_USER', entityType: 'User', entityId: user.id, newValue: user });
  res.status(201).json({ user });
}

export async function updateUser(req, res) {
  const old = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!old) throw new ApiError(404, 'User not found.');

  const data = { ...req.body };
  if (data.password) data.password = await bcrypt.hash(data.password, 12);

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data,
    select: { id: true, name: true, email: true, role: true, department: true, managerId: true },
  });

  await auditLog({ userId: req.user.id, action: 'UPDATE_USER', entityType: 'User', entityId: user.id, oldValue: old, newValue: user });
  res.json({ user });
}

export async function deleteUser(req, res) {
  const old = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!old) throw new ApiError(404, 'User not found.');

  await prisma.user.delete({ where: { id: req.params.id } });
  await auditLog({ userId: req.user.id, action: 'DELETE_USER', entityType: 'User', entityId: req.params.id, oldValue: old });
  res.status(204).send();
}

export async function unlockGoals(req, res) {
  requireFields(req.body, ['employeeId']);
  const result = await prisma.goal.updateMany({
    where: { employeeId: req.body.employeeId, status: 'APPROVED' },
    data: { locked: false, status: 'RETURNED' },
  });

  await auditLog({ userId: req.user.id, action: 'UNLOCK_GOALS', entityType: 'GoalSheet', entityId: req.body.employeeId, newValue: result });
  res.json({ message: 'Approved goals unlocked.', count: result.count });
}

export async function assignSharedGoal(req, res) {
  requireFields(req.body, ['primaryOwnerId', 'employeeIds', 'title', 'description', 'thrustArea', 'uomType', 'target', 'weightage']);

  const sharedGoal = await prisma.sharedGoal.create({
    data: {
      primaryOwnerId: req.body.primaryOwnerId,
      title: req.body.title,
      description: req.body.description,
      thrustArea: req.body.thrustArea,
      uomType: req.body.uomType,
      target: String(req.body.target),
      deadline: req.body.deadline ? new Date(req.body.deadline) : undefined,
      goals: {
        create: req.body.employeeIds.map((employeeId) => ({
          employeeId,
          title: req.body.title,
          description: req.body.description,
          thrustArea: req.body.thrustArea,
          uomType: req.body.uomType,
          target: String(req.body.target),
          deadline: req.body.deadline ? new Date(req.body.deadline) : undefined,
          weightage: req.body.weightage,
        })),
      },
    },
    include: { goals: true },
  });

  await auditLog({ userId: req.user.id, action: 'ASSIGN_SHARED_GOAL', entityType: 'SharedGoal', entityId: sharedGoal.id, newValue: sharedGoal });
  res.status(201).json({ sharedGoal });
}

export async function cycleWindows(req, res) {
  if (req.method === 'GET') {
    const windows = await prisma.cycleWindow.findMany({ orderBy: { type: 'asc' } });
    return res.json({ windows });
  }

  requireFields(req.body, ['windows']);
  await prisma.$transaction(
    req.body.windows.map((window) =>
      prisma.cycleWindow.upsert({
        where: { type: window.type },
        update: { startDate: new Date(window.startDate), endDate: new Date(window.endDate), active: window.active },
        create: { type: window.type, startDate: new Date(window.startDate), endDate: new Date(window.endDate), active: window.active },
      }),
    ),
  );

  await auditLog({ userId: req.user.id, action: 'UPSERT_CYCLE_WINDOWS', entityType: 'CycleWindow', entityId: 'cycle', newValue: req.body.windows });
  return res.json({ message: 'Cycle windows saved.' });
}

export async function auditTrail(_req, res) {
  const logs = await prisma.auditLog.findMany({
    include: { user: { select: { name: true, email: true, role: true } } },
    orderBy: { timestamp: 'desc' },
    take: 500,
  });

  res.json({ logs });
}

