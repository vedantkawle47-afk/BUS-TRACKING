import type { User } from '../mockData';
import { mockUsers } from '../mockData';

export type AppRole = 'student' | 'parent' | 'admin';

export interface AuthSession {
  user: User;
  role: AppRole;
  token: string;
}

const STORAGE_KEY = 'campustrack_session';

export const DEMO_CREDENTIALS: Record<
  AppRole,
  { email: string; password: string; hint: string }[]
> = {
  student: [
    { email: 'rahul.deshmukh@student.mit.edu', password: 'student123', hint: 'Rahul Deshmukh (MIT)' },
    { email: 'priya.sharma@student.mit.edu', password: 'student123', hint: 'Priya Sharma (MIT)' },
    { email: 'aarav.mehta@student.symbiosis.edu', password: 'student123', hint: 'Aarav Mehta (Symbiosis)' },
    { email: 'sneha.thakur@student.coep.edu', password: 'student123', hint: 'Sneha Thakur (COEP)' },
    { email: 'karan.joshi@student.fergusson.edu', password: 'student123', hint: 'Karan Joshi (Fergusson)' },
    { email: 'divya.kulkarni@student.vitpune.edu', password: 'student123', hint: 'Divya Kulkarni (VIT Pune)' },
    { email: 'nisha.naik@student.mit.edu', password: 'student123', hint: 'Nisha Naik (MIT)' },
    { email: 'akash.g@student.mit.edu', password: 'student123', hint: 'Akash Gaikwad (MIT)' },
  ],
  parent: [
    { email: 'sunita@parent.com', password: 'parent123', hint: 'Mrs. Sunita Deshmukh' },
    { email: 'rajesh@parent.com', password: 'parent123', hint: 'Mr. Rajesh Sharma' },
    { email: 'pooja.mehta@parent.com', password: 'parent123', hint: 'Mrs. Pooja Mehta' },
    { email: 'vikram.thakur@parent.com', password: 'parent123', hint: 'Mr. Vikram Thakur' },
    { email: 'anita.kulkarni@parent.com', password: 'parent123', hint: 'Mrs. Anita Kulkarni' },
    { email: 'deepak.joshi@parent.com', password: 'parent123', hint: 'Mr. Deepak Joshi' },
    { email: 'ganesh.wagh@parent.com', password: 'parent123', hint: 'Mr. Ganesh Wagh' },
  ],
  admin: [
    { email: 'admin@mit.edu', password: 'admin123', hint: 'Dr. Sandeep Kadu (MIT Pune)' },
    { email: 'admin@symbiosis.edu', password: 'admin123', hint: 'Prof. Anjali Kulkarni (Symbiosis)' },
    { email: 'admin@coep.edu', password: 'admin123', hint: 'Dr. Ravi Joshi (COEP)' },
    { email: 'admin@fergusson.edu', password: 'admin123', hint: 'Ms. Preethi Nair (Fergusson)' },
    { email: 'admin@vitpune.edu', password: 'admin123', hint: 'Mr. Suresh Patil (VIT Pune)' },
    { email: 'admin@dypatil.edu', password: 'admin123', hint: 'Mrs. Kavita Deshpande (DY Patil)' },
    { email: 'admin@indira.edu', password: 'admin123', hint: 'Mr. Nitin Borse (Indira)' },
    { email: 'admin@modern.edu', password: 'admin123', hint: 'Dr. Meena Gaikwad (Modern College)' },
  ],
};

export function loginWithCredentials(
  role: AppRole,
  email: string,
  password: string
): AuthSession | null {
  const normalized = email.trim().toLowerCase();
  const defaultPassword = role === 'admin' ? 'admin123' : role === 'parent' ? 'parent123' : 'student123';
  const hasListedCredential = DEMO_CREDENTIALS[role].some(
    (c) => c.email.toLowerCase() === normalized && c.password === password
  );

  const user = mockUsers.find(
    (u) => u.email.toLowerCase() === normalized && u.role === role
  );
  if (!user) return null;
  if (!hasListedCredential && password !== defaultPassword) return null;

  return {
    user,
    role,
    token: `demo-${user.id}-${Date.now()}`,
  };
}

export function saveSession(session: AuthSession): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function loadSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    const user = mockUsers.find((u) => u.id === parsed.user?.id);
    if (!user) return null;
    if (user.role !== parsed.role) return null;
    return { ...parsed, user };
  } catch {
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEY);
}
