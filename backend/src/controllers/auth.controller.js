import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { Roles } from '../constants/enums.js';
import { ApiError } from '../utils/ApiError.js';
import { assertEmail, requireFields } from '../utils/validators.js';

function signToken(user) {
  return jwt.sign({ role: user.role }, env.jwtSecret, {
    subject: user.id,
    expiresIn: env.jwtExpiresIn,
  });
}

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  managerId: user.managerId,
});

export async function login(req, res) {
  requireFields(req.body, ['email', 'password']);
  const user = await prisma.user.findUnique({ where: { email: req.body.email } });

  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  res.json({ token: signToken(user), user: publicUser(user) });
}

export async function register(req, res) {
  requireFields(req.body, ['name', 'email', 'password']);
  assertEmail(req.body.email);

  const count = await prisma.user.count();
  const role = count === 0 ? Roles.ADMIN : Roles.EMPLOYEE;
  const password = await bcrypt.hash(req.body.password, 12);

  const user = await prisma.user.create({
    data: {
      name: req.body.name,
      email: req.body.email,
      password,
      role,
      department: req.body.department || 'General',
    },
  });

  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}

export async function me(req, res) {
  res.json({ user: req.user });
}

export async function logout(_req, res) {
  res.json({ message: 'Logged out. Remove the token on the client.' });
}

