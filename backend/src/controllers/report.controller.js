import { prisma } from '../config/prisma.js';

function csvEscape(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export async function dashboard(req, res) {
  const [users, goals, checkIns] = await Promise.all([
    prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
    prisma.goal.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.checkIn.groupBy({ by: ['quarter'], _avg: { progressScore: true }, _count: { _all: true } }),
  ]);

  res.json({
    users: users.map((row) => ({ role: row.role, count: row._count._all })),
    goals: goals.map((row) => ({ status: row.status, count: row._count._all })),
    checkIns: checkIns.map((row) => ({
      quarter: row.quarter,
      avgProgress: row._avg.progressScore || 0,
      count: row._count._all,
    })),
  });
}

export async function exportAchievements(_req, res) {
  const rows = await prisma.checkIn.findMany({
    include: { goal: { include: { employee: true } } },
    orderBy: [{ goal: { employee: { name: 'asc' } } }, { quarter: 'asc' }],
  });

  const header = ['Employee', 'Department', 'Goal', 'Quarter', 'Target', 'Achievement', 'Status', 'Progress Score', 'Manager Comment'];
  const body = rows.map((row) => [
    row.goal.employee.name,
    row.goal.employee.department,
    row.goal.title,
    row.quarter,
    row.goal.target,
    row.achievement,
    row.status,
    row.progressScore,
    row.managerComment,
  ]);

  const csv = [header, ...body].map((line) => line.map(csvEscape).join(',')).join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="achievement-report.csv"');
  res.send(csv);
}
