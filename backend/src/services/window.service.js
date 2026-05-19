const monthMap = {
  GOAL_SETTING: [4],
  Q1: [6],
  Q2: [9],
  Q3: [0],
  Q4: [2, 3],
};

export function isWindowOpen(type, now = new Date()) {
  return monthMap[type]?.includes(now.getMonth()) ?? false;
}

