import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function upsertUser(user) {
  return prisma.user.upsert({
    where: { email: user.email },
    update: {},
    create: {
      ...user,
      password: await bcrypt.hash(user.password, 12),
    },
  });
}

async function main() {
  const admin = await upsertUser({
    name: 'Asha HR Admin',
    email: 'admin@atomquest.local',
    password: 'Admin@123',
    role: 'ADMIN',
    department: 'Human Resources',
  });

  const manager = await upsertUser({
    name: 'Rohan Manager',
    email: 'manager@atomquest.local',
    password: 'Manager@123',
    role: 'MANAGER',
    department: 'Engineering',
  });

  const employee = await upsertUser({
    name: 'Neha Employee',
    email: 'employee@atomquest.local',
    password: 'Employee@123',
    role: 'EMPLOYEE',
    department: 'Engineering',
    managerId: manager.id,
  });

  await prisma.goal.createMany({
    data: [
      {
        employeeId: employee.id,
        title: 'Improve sprint predictability',
        description: 'Increase committed vs delivered story point accuracy.',
        thrustArea: 'Delivery Excellence',
        uomType: 'PERCENTAGE_HIGHER',
        target: '90',
        weightage: 40,
        status: 'APPROVED',
        locked: true,
      },
      {
        employeeId: employee.id,
        title: 'Reduce production incidents',
        description: 'Lower customer-impacting production incidents.',
        thrustArea: 'Operational Reliability',
        uomType: 'NUMERIC_LOWER',
        target: '3',
        weightage: 30,
        status: 'APPROVED',
        locked: true,
      },
      {
        employeeId: employee.id,
        title: 'Mentor associate engineers',
        description: 'Complete structured mentoring plans.',
        thrustArea: 'People Development',
        uomType: 'NUMERIC_HIGHER',
        target: '4',
        weightage: 30,
        status: 'APPROVED',
        locked: true,
      },
    ],
    skipDuplicates: true,
  });

  const now = new Date();
  const year = now.getFullYear();
  await prisma.cycleWindow.createMany({
    data: [
      { type: 'GOAL_SETTING', startDate: new Date(year, 4, 1), endDate: new Date(year, 4, 31), active: true },
      { type: 'Q1', startDate: new Date(year, 6, 1), endDate: new Date(year, 6, 31), active: true },
      { type: 'Q2', startDate: new Date(year, 9, 1), endDate: new Date(year, 9, 31), active: true },
      { type: 'Q3', startDate: new Date(year + 1, 0, 1), endDate: new Date(year + 1, 0, 31), active: true },
      { type: 'Q4', startDate: new Date(year + 1, 2, 1), endDate: new Date(year + 1, 3, 30), active: true },
    ],
    skipDuplicates: true,
  });

  console.log('Seed complete.');
  console.log('Admin: admin@atomquest.local / Admin@123');
  console.log('Manager: manager@atomquest.local / Manager@123');
  console.log('Employee: employee@atomquest.local / Employee@123');
  void admin;
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

