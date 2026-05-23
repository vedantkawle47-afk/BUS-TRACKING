import type { CheckIn, BusConditionReport } from '../mockData';

const CHECKINS_KEY = 'campustrack_check_ins';
const CONDITIONS_KEY = 'campustrack_bus_conditions';

export function loadCheckInsLocal(): CheckIn[] {
  try {
    const raw = localStorage.getItem(CHECKINS_KEY);
    return raw ? (JSON.parse(raw) as CheckIn[]) : [];
  } catch {
    return [];
  }
}

export function saveCheckInsLocal(checkIns: CheckIn[]): void {
  localStorage.setItem(CHECKINS_KEY, JSON.stringify(checkIns));
}

export function loadConditionsLocal(): BusConditionReport[] {
  try {
    const raw = localStorage.getItem(CONDITIONS_KEY);
    return raw ? (JSON.parse(raw) as BusConditionReport[]) : [];
  } catch {
    return [];
  }
}

export function saveConditionsLocal(reports: BusConditionReport[]): void {
  localStorage.setItem(CONDITIONS_KEY, JSON.stringify(reports));
}
