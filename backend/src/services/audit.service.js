import { prisma } from '../config/prisma.js';

function toJson(value) {
  if (value === undefined || value === null) return undefined;
  return JSON.parse(
    JSON.stringify(value, (_key, item) => {
      if (typeof item === 'bigint') return item.toString();
      return item;
    }),
  );
}

export async function auditLog({ userId, action, entityType, entityId, oldValue, newValue }) {
  await prisma.auditLog.create({
    data: {
      userId,
      action,
      entityType,
      entityId,
      oldValue: toJson(oldValue),
      newValue: toJson(newValue),
    },
  });
}
