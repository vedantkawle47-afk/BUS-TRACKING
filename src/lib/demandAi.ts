import type { Bus, Route, DemandPrediction } from '../mockData';

export function computeDemandPredictions(
  buses: Bus[],
  routes: Route[],
  examDayMode: boolean
): DemandPrediction[] {
  const day = new Date().getDay();
  const isMonday = day === 1;
  const hour = new Date().getHours();
  const isMorningRush = hour >= 6 && hour <= 9;

  return routes.map((route, idx) => {
    const routeBuses = buses.filter((b) => b.routeId === route.id && b.currentStatus === 'active');
    const avgOccupancy =
      routeBuses.length > 0
        ? routeBuses.reduce((s, b) => s + (b.currentOccupancy / b.capacity) * 100, 0) / routeBuses.length
        : 40;

    let boost = 0;
    let dayContext = 'Regular weekday';
    if (examDayMode) {
      boost += 18;
      dayContext = 'Exam day (+30 min early buses)';
    }
    if (isMonday && isMorningRush) {
      boost += 22;
      dayContext = 'Monday post-weekend surge';
    }
    if (idx === 1) boost += 12;

    const predictedLoadPercent = Math.min(98, Math.round(avgOccupancy + boost));
    const expectedExtraStudents = Math.round((predictedLoadPercent - avgOccupancy) * 0.5);
    const confidence = examDayMode || isMonday ? 88 : 72;

    let suggestion = 'Current fleet allocation is adequate.';
    if (predictedLoadPercent >= 85) {
      suggestion = `Deploy 1 spare bus on ${route.name.split(':')[0]} before 7:00 AM.`;
    } else if (predictedLoadPercent >= 70) {
      suggestion = 'Monitor first 3 stops; consider skip-stop express if load exceeds 90%.';
    }

    return {
      id: `demand-${route.id}`,
      routeId: route.id,
      routeName: route.name,
      predictedLoadPercent,
      expectedExtraStudents,
      suggestion,
      confidence,
      dayContext,
      timestamp: new Date().toISOString(),
    };
  });
}
