export function calculateProgress({ uomType, target, achievement, deadline, completionDate }) {
  const numericTarget = Number(target);
  const numericAchievement = Number(achievement);

  if (uomType === 'ZERO_BASED') {
    return numericAchievement === 0 ? 100 : 0;
  }

  if (uomType === 'TIMELINE') {
    if (!deadline || !completionDate) return 0;
    const due = new Date(deadline).getTime();
    const done = new Date(completionDate).getTime();
    return done <= due ? 100 : 75;
  }

  if (!numericTarget || Number.isNaN(numericAchievement)) return 0;

  const ratio =
    uomType === 'NUMERIC_LOWER' || uomType === 'PERCENTAGE_LOWER'
      ? numericTarget / Math.max(numericAchievement, 0.0001)
      : numericAchievement / numericTarget;

  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

