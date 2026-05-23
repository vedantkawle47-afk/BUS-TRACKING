/** CampusTrack QR formats (print on student ID card or bus door sticker) */

export type ParsedQr =
  | { type: 'student'; studentId: string; rollNumber?: string; name?: string }
  | { type: 'bus'; busId: string }
  | { type: 'checkin'; busId: string; stopName: string };

export function buildStudentQrPayload(
  studentId: string,
  rollNumber: string,
  name: string
): string {
  const params = new URLSearchParams({
    studentId,
    roll: rollNumber,
    name,
  });
  return `campustrack://student?${params.toString()}`;
}

export function buildBusQrPayload(busId: string, busNumber?: string): string {
  const params = new URLSearchParams({ busId });
  if (busNumber) params.set('label', busNumber);
  return `campustrack://bus?${params.toString()}`;
}

export function buildCheckInQrPayload(busId: string, stopName: string): string {
  const params = new URLSearchParams({ busId, stop: stopName });
  return `campustrack://checkin?${params.toString()}`;
}

export function parseQrPayload(raw: string): ParsedQr | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    if (trimmed.startsWith('campustrack://')) {
      const url = new URL(trimmed);
      const host = url.hostname || url.pathname.replace(/^\/+/, '');

      if (host === 'student') {
        const studentId = url.searchParams.get('studentId');
        if (!studentId) return null;
        return {
          type: 'student',
          studentId,
          rollNumber: url.searchParams.get('roll') ?? undefined,
          name: url.searchParams.get('name') ?? undefined,
        };
      }

      if (host === 'bus') {
        const busId = url.searchParams.get('busId');
        if (!busId) return null;
        return { type: 'bus', busId };
      }

      if (host === 'checkin') {
        const busId = url.searchParams.get('busId');
        const stopName = url.searchParams.get('stop');
        if (!busId || !stopName) return null;
        return { type: 'checkin', busId, stopName: decodeURIComponent(stopName) };
      }
    }

    if (trimmed.startsWith('{')) {
      const json = JSON.parse(trimmed) as Record<string, string>;
      if (json.studentId) {
        return {
          type: 'student',
          studentId: json.studentId,
          rollNumber: json.roll,
          name: json.name,
        };
      }
      if (json.busId && (json.stop || json.stopName)) {
        return {
          type: 'checkin',
          busId: json.busId,
          stopName: json.stop ?? json.stopName,
        };
      }
      if (json.busId) return { type: 'bus', busId: json.busId };
    }

    if (trimmed.startsWith('STU:')) {
      const studentId = trimmed.slice(4).trim();
      if (studentId) return { type: 'student', studentId };
    }

    if (trimmed.includes('|')) {
      const [busId, stopName] = trimmed.split('|').map((s) => s.trim());
      if (busId && stopName) return { type: 'checkin', busId, stopName };
    }
  } catch {
    return null;
  }

  return null;
}
