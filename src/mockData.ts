// CampusTrack Mock Data
// Centered around Pune metropolitan area colleges & schools

export interface Stop {
  name: string;
  lat: number;
  lng: number;
  sequence: number;
}

export interface Route {
  id: string;
  name: string;
  stops: Stop[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'student' | 'parent' | 'admin' | 'driver';
  institutionId?: string;
}

export interface Student {
  userId: string;
  rollNumber: string;
  parentId: string;
  currentStop?: string;
  rewardsPoints: number;
  institutionId?: string;
  busId?: string;
}

export interface Driver {
  userId: string;
  safetyScore: number;
  tripsCount: number;
  complaintsCount: number;
  status: 'active' | 'idle' | 'off-duty';
  recentRatings: number[];
}

export interface Bus {
  id: string;
  busNumber: string;
  driverId: string;
  routeId: string;
  currentStatus: 'active' | 'idle' | 'maintenance';
  currentOccupancy: number;
  capacity: number;
  latitude: number;
  longitude: number;
  heading: number;
  lastUpdated: string;
  routeProgress: number;
  direction: 1 | -1;
  institutionId: string;
}

export interface CheckIn {
  id: string;
  studentId: string;
  studentName: string;
  tripId: string;
  busId: string;
  busNumber: string;
  stopName: string;
  timestamp: string;
  photoUrl?: string;
}

export interface Rating {
  id: string;
  studentId: string;
  studentName: string;
  driverId: string;
  driverName: string;
  tripId: string;
  rating: 'smooth' | 'aggressive' | 'dangerous';
  comment: string;
  timestamp: string;
}

export interface SOSAlert {
  id: string;
  studentId: string;
  studentName: string;
  studentPhone: string;
  busId: string;
  busNumber: string;
  latitude: number;
  longitude: number;
  status: 'active' | 'resolved';
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'check_in' | 'sos' | 'delay' | 'weather' | 'exam' | 'system';
  read: boolean;
  timestamp: string;
}

export interface Incident {
  id: string;
  busId: string;
  busNumber: string;
  type: 'harsh_brake' | 'sudden_stop' | 'overspeeding' | 'phone_usage';
  speed: number;
  latitude: number;
  longitude: number;
  timestamp: string;
}

export type BusConditionCategory = 'ac' | 'seats' | 'cleanliness' | 'lights' | 'other';

export interface BusConditionReport {
  id: string;
  busId: string;
  busNumber: string;
  studentId: string;
  studentName: string;
  category: BusConditionCategory;
  description: string;
  status: 'open' | 'in_progress' | 'resolved';
  timestamp: string;
  photoUrl?: string;
}

export interface LateBusAlert {
  id: string;
  busId: string;
  busNumber: string;
  routeName: string;
  delayMinutes: number;
  scheduledTime: string;
  reason: string;
  timestamp: string;
}

export interface DemandPrediction {
  id: string;
  routeId: string;
  routeName: string;
  predictedLoadPercent: number;
  expectedExtraStudents: number;
  suggestion: string;
  confidence: number;
  dayContext: string;
  timestamp: string;
}

export interface BusSchedule {
  busId: string;
  scheduledDeparture: string;
  delayMinutes: number;
}

export interface Institution {
  id: string;
  name: string;
  shortName: string;
  lat: number;
  lng: number;
  address: string;
  color: string;
}

// ─────────────────────────────────────────────
// INSTITUTIONS (8 Pune Schools/Colleges)
// ─────────────────────────────────────────────
export const mockInstitutions: Institution[] = [
  { id: 'inst-1', name: 'MIT Academy of Engineering, Alandi Road', shortName: 'MIT Pune', lat: 18.6753, lng: 73.8297, address: 'Alandi Road, Dehu Road Cantonment', color: '#0066FF' },
  { id: 'inst-2', name: 'Symbiosis International University', shortName: 'Symbiosis', lat: 18.5271, lng: 73.8229, address: 'Senapati Bapat Road, Pune', color: '#8B5CF6' },
  { id: 'inst-3', name: 'College of Engineering Pune (COEP)', shortName: 'COEP', lat: 18.5308, lng: 73.8481, address: 'Wellesly Rd, Shivajinagar', color: '#10B981' },
  { id: 'inst-4', name: 'Fergusson College', shortName: 'Fergusson', lat: 18.5224, lng: 73.8390, address: 'Fergusson College Rd, Shivajinagar', color: '#F59E0B' },
  { id: 'inst-5', name: 'VIT Pune (Vishwakarma IT)', shortName: 'VIT Pune', lat: 18.5132, lng: 73.8542, address: 'Survey No. 2/3, Kondhwa Rd', color: '#EF4444' },
  { id: 'inst-6', name: 'DY Patil International School', shortName: 'DY Patil', lat: 18.5677, lng: 73.7769, address: 'Aundh, Pune', color: '#06B6D4' },
  { id: 'inst-7', name: 'Indira College of Engineering', shortName: 'Indira', lat: 18.6421, lng: 73.7245, address: 'Parandwadi, Marunji', color: '#D97706' },
  { id: 'inst-8', name: 'Modern College of Arts, Science & Commerce', shortName: 'Modern College', lat: 18.5267, lng: 73.8489, address: 'Shivajinagar, Pune', color: '#7C3AED' },
];

mockInstitutions.push(
  { id: 'inst-9', name: 'Bharati Vidyapeeth English Medium School', shortName: 'Bharati School', lat: 18.4575, lng: 73.8553, address: 'Katraj, Pune', color: '#0F766E' },
  { id: 'inst-10', name: 'The Bishop School, Camp', shortName: 'Bishop School', lat: 18.5146, lng: 73.8786, address: 'Camp, Pune', color: '#BE123C' },
  { id: 'inst-11', name: 'Delhi Public School Pune', shortName: 'DPS Pune', lat: 18.5590, lng: 73.9069, address: 'Nyati County, Pune', color: '#4338CA' },
  { id: 'inst-12', name: 'Vikhe Patil Memorial School', shortName: 'Vikhe Patil', lat: 18.5672, lng: 73.7774, address: 'Senapati Bapat Road, Pune', color: '#15803D' }
);

export const COLLEGE_LOCATION = mockInstitutions[0];

// ─────────────────────────────────────────────
// ROUTES (8 routes across Pune)
// ─────────────────────────────────────────────
export const mockRoutes: Route[] = [
  {
    id: 'route-1',
    name: 'Route 1: Hinjewadi IT Park → MIT',
    stops: [
      { name: 'Rajiv Gandhi Infotech Park Gate', lat: 18.5912, lng: 73.7389, sequence: 1 },
      { name: 'Hinjewadi Phase 1', lat: 18.5978, lng: 73.7495, sequence: 2 },
      { name: 'Wakad Bridge', lat: 18.5994, lng: 73.7621, sequence: 3 },
      { name: 'Balewadi High Street', lat: 18.6102, lng: 73.7758, sequence: 4 },
      { name: 'MIT College Campus', lat: 18.6753, lng: 73.8297, sequence: 5 },
    ],
  },
  {
    id: 'route-2',
    name: 'Route 2: Wakad – Baner – Aundh',
    stops: [
      { name: 'Wakad Datta Mandir', lat: 18.6045, lng: 73.7582, sequence: 1 },
      { name: 'Baner Road Junction', lat: 18.5598, lng: 73.7756, sequence: 2 },
      { name: 'University Circle', lat: 18.5456, lng: 73.7891, sequence: 3 },
      { name: 'Pashan Sus Road', lat: 18.5389, lng: 73.8012, sequence: 4 },
      { name: 'MIT College Campus', lat: 18.6753, lng: 73.8297, sequence: 5 },
    ],
  },
  {
    id: 'route-3',
    name: 'Route 3: Kothrud – Deccan',
    stops: [
      { name: 'Kothrud Depot', lat: 18.5074, lng: 73.8077, sequence: 1 },
      { name: 'Karve Nagar', lat: 18.5012, lng: 73.8156, sequence: 2 },
      { name: 'Deccan Gymkhana', lat: 18.5158, lng: 73.8421, sequence: 3 },
      { name: 'Sinhagad Road', lat: 18.5289, lng: 73.8512, sequence: 4 },
      { name: 'MIT College Campus', lat: 18.6753, lng: 73.8297, sequence: 5 },
    ],
  },
  {
    id: 'route-4',
    name: 'Route 4: Pimpri – Chinchwad',
    stops: [
      { name: 'Pimpri Station', lat: 18.6289, lng: 73.8012, sequence: 1 },
      { name: 'Chinchwad Gaothan', lat: 18.6345, lng: 73.7898, sequence: 2 },
      { name: 'Nigdi Pradhikaran', lat: 18.6512, lng: 73.7756, sequence: 3 },
      { name: 'Ravet Bridge', lat: 18.6623, lng: 73.7612, sequence: 4 },
      { name: 'MIT College Campus', lat: 18.6753, lng: 73.8297, sequence: 5 },
    ],
  },
  {
    id: 'route-5',
    name: 'Route 5: Hadapsar – Magarpatta',
    stops: [
      { name: 'Hadapsar Gadital', lat: 18.5089, lng: 73.9267, sequence: 1 },
      { name: 'Magarpatta City Gate', lat: 18.5156, lng: 73.9345, sequence: 2 },
      { name: 'Kharadi Bypass', lat: 18.5523, lng: 73.9412, sequence: 3 },
      { name: 'Viman Nagar', lat: 18.5678, lng: 73.9123, sequence: 4 },
      { name: 'MIT College Campus', lat: 18.6753, lng: 73.8297, sequence: 5 },
    ],
  },
  {
    id: 'route-6',
    name: 'Route 6: Katraj – Swargate – Symbiosis',
    stops: [
      { name: 'Katraj Bus Stand', lat: 18.4535, lng: 73.8679, sequence: 1 },
      { name: 'Swargate', lat: 18.4975, lng: 73.8593, sequence: 2 },
      { name: 'Shivajinagar Station', lat: 18.5308, lng: 73.8481, sequence: 3 },
      { name: 'FC Road', lat: 18.5224, lng: 73.8390, sequence: 4 },
      { name: 'Symbiosis Campus', lat: 18.5271, lng: 73.8229, sequence: 5 },
    ],
  },
  {
    id: 'route-7',
    name: 'Route 7: Yerawada – Kalyani Nagar – COEP',
    stops: [
      { name: 'Yerawada Jail Chowk', lat: 18.5491, lng: 73.8890, sequence: 1 },
      { name: 'Kalyani Nagar', lat: 18.5497, lng: 73.9012, sequence: 2 },
      { name: 'Mundhwa Bridge', lat: 18.5423, lng: 73.8734, sequence: 3 },
      { name: 'Sangamwadi', lat: 18.5312, lng: 73.8567, sequence: 4 },
      { name: 'COEP Campus', lat: 18.5308, lng: 73.8481, sequence: 5 },
    ],
  },
  {
    id: 'route-8',
    name: 'Route 8: Kondhwa – Wanowrie – VIT',
    stops: [
      { name: 'Kondhwa Budruk', lat: 18.4745, lng: 73.8934, sequence: 1 },
      { name: 'NIBM Road', lat: 18.4823, lng: 73.8867, sequence: 2 },
      { name: 'Wanowrie Market', lat: 18.4912, lng: 73.8756, sequence: 3 },
      { name: 'Fatima Nagar', lat: 18.5023, lng: 73.8645, sequence: 4 },
      { name: 'VIT Pune Campus', lat: 18.5132, lng: 73.8542, sequence: 5 },
    ],
  },
];

// ─────────────────────────────────────────────
// USERS
// ─────────────────────────────────────────────
export const mockUsers: User[] = [
  // ── ADMINS (one per institution) ──
  { id: 'user-admin-1', name: 'Dr. Sandeep Kadu', email: 'admin@mit.edu', phone: '+91 98230 12345', role: 'admin', institutionId: 'inst-1' },
  { id: 'user-admin-2', name: 'Prof. Anjali Kulkarni', email: 'admin@symbiosis.edu', phone: '+91 98230 22222', role: 'admin', institutionId: 'inst-2' },
  { id: 'user-admin-3', name: 'Dr. Ravi Joshi', email: 'admin@coep.edu', phone: '+91 98230 33333', role: 'admin', institutionId: 'inst-3' },
  { id: 'user-admin-4', name: 'Ms. Preethi Nair', email: 'admin@fergusson.edu', phone: '+91 98230 44444', role: 'admin', institutionId: 'inst-4' },
  { id: 'user-admin-5', name: 'Mr. Suresh Patil', email: 'admin@vitpune.edu', phone: '+91 98230 55555', role: 'admin', institutionId: 'inst-5' },
  { id: 'user-admin-6', name: 'Mrs. Kavita Deshpande', email: 'admin@dypatil.edu', phone: '+91 98230 66666', role: 'admin', institutionId: 'inst-6' },
  { id: 'user-admin-7', name: 'Mr. Nitin Borse', email: 'admin@indira.edu', phone: '+91 98230 77777', role: 'admin', institutionId: 'inst-7' },
  { id: 'user-admin-8', name: 'Dr. Meena Gaikwad', email: 'admin@modern.edu', phone: '+91 98230 88888', role: 'admin', institutionId: 'inst-8' },

  // ── DRIVERS (8 drivers) ──
  { id: 'user-driver-1', name: 'Ramesh Shinde', email: 'ramesh@campustrack.com', phone: '+91 88881 11111', role: 'driver' },
  { id: 'user-driver-2', name: 'Anil Gondane', email: 'anil@campustrack.com', phone: '+91 88882 22222', role: 'driver' },
  { id: 'user-driver-3', name: 'Vinod Gawande', email: 'vinod@campustrack.com', phone: '+91 88883 33333', role: 'driver' },
  { id: 'user-driver-4', name: 'Suresh Pawar', email: 'suresh.pawar@campustrack.com', phone: '+91 88884 44444', role: 'driver' },
  { id: 'user-driver-5', name: 'Manoj Kale', email: 'manoj.kale@campustrack.com', phone: '+91 88885 55555', role: 'driver' },
  { id: 'user-driver-6', name: 'Pravin Bhosale', email: 'pravin@campustrack.com', phone: '+91 88886 66666', role: 'driver' },
  { id: 'user-driver-7', name: 'Dilip More', email: 'dilip@campustrack.com', phone: '+91 88887 77777', role: 'driver' },
  { id: 'user-driver-8', name: 'Santosh Waghmare', email: 'santosh@campustrack.com', phone: '+91 88888 88888', role: 'driver' },

  // ── PARENTS (10 parents) ──
  { id: 'user-parent-1', name: 'Mrs. Sunita Deshmukh', email: 'sunita@parent.com', phone: '+91 94221 55555', role: 'parent' },
  { id: 'user-parent-2', name: 'Mr. Rajesh Sharma', email: 'rajesh@parent.com', phone: '+91 94221 66666', role: 'parent' },
  { id: 'user-parent-3', name: 'Mrs. Pooja Mehta', email: 'pooja.mehta@parent.com', phone: '+91 94221 77777', role: 'parent' },
  { id: 'user-parent-4', name: 'Mr. Vikram Thakur', email: 'vikram.thakur@parent.com', phone: '+91 94221 88888', role: 'parent' },
  { id: 'user-parent-5', name: 'Mrs. Anita Kulkarni', email: 'anita.kulkarni@parent.com', phone: '+91 94221 99999', role: 'parent' },
  { id: 'user-parent-6', name: 'Mr. Deepak Joshi', email: 'deepak.joshi@parent.com', phone: '+91 94222 11111', role: 'parent' },
  { id: 'user-parent-7', name: 'Mrs. Rupa Patil', email: 'rupa.patil@parent.com', phone: '+91 94222 22222', role: 'parent' },
  { id: 'user-parent-8', name: 'Mr. Ganesh Wagh', email: 'ganesh.wagh@parent.com', phone: '+91 94222 33333', role: 'parent' },
  { id: 'user-parent-9', name: 'Mrs. Smita Bhosale', email: 'smita.bhosale@parent.com', phone: '+91 94222 44444', role: 'parent' },
  { id: 'user-parent-10', name: 'Mr. Ashok Naik', email: 'ashok.naik@parent.com', phone: '+91 94222 55555', role: 'parent' },

  // ── STUDENTS (25 students) ──
  { id: 'user-student-1', name: 'Rahul Deshmukh', email: 'rahul.deshmukh@student.mit.edu', phone: '+91 77700 88888', role: 'student', institutionId: 'inst-1' },
  { id: 'user-student-2', name: 'Priya Sharma', email: 'priya.sharma@student.mit.edu', phone: '+91 77700 99999', role: 'student', institutionId: 'inst-1' },
  { id: 'user-student-3', name: 'Aarav Mehta', email: 'aarav.mehta@student.symbiosis.edu', phone: '+91 77701 11111', role: 'student', institutionId: 'inst-2' },
  { id: 'user-student-4', name: 'Sneha Thakur', email: 'sneha.thakur@student.coep.edu', phone: '+91 77701 22222', role: 'student', institutionId: 'inst-3' },
  { id: 'user-student-5', name: 'Karan Joshi', email: 'karan.joshi@student.fergusson.edu', phone: '+91 77701 33333', role: 'student', institutionId: 'inst-4' },
  { id: 'user-student-6', name: 'Divya Kulkarni', email: 'divya.kulkarni@student.vitpune.edu', phone: '+91 77701 44444', role: 'student', institutionId: 'inst-5' },
  { id: 'user-student-7', name: 'Rohan Patil', email: 'rohan.patil@student.dypatil.edu', phone: '+91 77701 55555', role: 'student', institutionId: 'inst-6' },
  { id: 'user-student-8', name: 'Ananya Wagh', email: 'ananya.wagh@student.indira.edu', phone: '+91 77701 66666', role: 'student', institutionId: 'inst-7' },
  { id: 'user-student-9', name: 'Siddharth Bhosale', email: 'sid.bhosale@student.modern.edu', phone: '+91 77701 77777', role: 'student', institutionId: 'inst-8' },
  { id: 'user-student-10', name: 'Nisha Naik', email: 'nisha.naik@student.mit.edu', phone: '+91 77701 88888', role: 'student', institutionId: 'inst-1' },
  { id: 'user-student-11', name: 'Akash Gaikwad', email: 'akash.g@student.mit.edu', phone: '+91 77702 11111', role: 'student', institutionId: 'inst-1' },
  { id: 'user-student-12', name: 'Pooja Borate', email: 'pooja.b@student.symbiosis.edu', phone: '+91 77702 22222', role: 'student', institutionId: 'inst-2' },
  { id: 'user-student-13', name: 'Ravi Jadhav', email: 'ravi.j@student.coep.edu', phone: '+91 77702 33333', role: 'student', institutionId: 'inst-3' },
  { id: 'user-student-14', name: 'Meera Kamble', email: 'meera.k@student.fergusson.edu', phone: '+91 77702 44444', role: 'student', institutionId: 'inst-4' },
  { id: 'user-student-15', name: 'Yash Shinde', email: 'yash.s@student.vitpune.edu', phone: '+91 77702 55555', role: 'student', institutionId: 'inst-5' },
  { id: 'user-student-16', name: 'Neha Pawar', email: 'neha.p@student.dypatil.edu', phone: '+91 77702 66666', role: 'student', institutionId: 'inst-6' },
  { id: 'user-student-17', name: 'Vishal More', email: 'vishal.m@student.indira.edu', phone: '+91 77702 77777', role: 'student', institutionId: 'inst-7' },
  { id: 'user-student-18', name: 'Shreya Dange', email: 'shreya.d@student.modern.edu', phone: '+91 77702 88888', role: 'student', institutionId: 'inst-8' },
  { id: 'user-student-19', name: 'Omkar Chavan', email: 'omkar.c@student.mit.edu', phone: '+91 77703 11111', role: 'student', institutionId: 'inst-1' },
  { id: 'user-student-20', name: 'Priyanka Mohite', email: 'priyanka.m@student.symbiosis.edu', phone: '+91 77703 22222', role: 'student', institutionId: 'inst-2' },
  { id: 'user-student-21', name: 'Arjun Khandekar', email: 'arjun.k@student.coep.edu', phone: '+91 77703 33333', role: 'student', institutionId: 'inst-3' },
  { id: 'user-student-22', name: 'Pallavi Sanas', email: 'pallavi.s@student.fergusson.edu', phone: '+91 77703 44444', role: 'student', institutionId: 'inst-4' },
  { id: 'user-student-23', name: 'Tejas Mane', email: 'tejas.m@student.vitpune.edu', phone: '+91 77703 55555', role: 'student', institutionId: 'inst-5' },
  { id: 'user-student-24', name: 'Komal Thorat', email: 'komal.t@student.dypatil.edu', phone: '+91 77703 66666', role: 'student', institutionId: 'inst-6' },
  { id: 'user-student-25', name: 'Sahil Deshpande', email: 'sahil.d@student.modern.edu', phone: '+91 77703 77777', role: 'student', institutionId: 'inst-8' },
];

mockUsers.push(
  { id: 'user-admin-9', name: 'Mrs. Shalini Apte', email: 'admin@bharatischool.edu', phone: '+91 98230 99991', role: 'admin', institutionId: 'inst-9' },
  { id: 'user-admin-10', name: 'Mr. Cyrus Dsouza', email: 'admin@bishopspune.edu', phone: '+91 98230 99992', role: 'admin', institutionId: 'inst-10' },
  { id: 'user-admin-11', name: 'Mrs. Nandita Rao', email: 'admin@dpspune.edu', phone: '+91 98230 99993', role: 'admin', institutionId: 'inst-11' },
  { id: 'user-admin-12', name: 'Mr. Prasad Oak', email: 'admin@vikhepatil.edu', phone: '+91 98230 99994', role: 'admin', institutionId: 'inst-12' },
  { id: 'user-parent-11', name: 'Mrs. Leena Shah', email: 'leena.shah@parent.com', phone: '+91 94222 66666', role: 'parent' },
  { id: 'user-parent-12', name: 'Mr. Amol Bendre', email: 'amol.bendre@parent.com', phone: '+91 94222 77777', role: 'parent' },
  { id: 'user-parent-13', name: 'Mrs. Farah Khan', email: 'farah.khan@parent.com', phone: '+91 94222 88888', role: 'parent' },
  { id: 'user-parent-14', name: 'Mr. Ritesh Kale', email: 'ritesh.kale@parent.com', phone: '+91 94222 99999', role: 'parent' },
  { id: 'user-student-26', name: 'Isha Shah', email: 'isha.shah@student.bharatischool.edu', phone: '+91 77704 11111', role: 'student', institutionId: 'inst-9' },
  { id: 'user-student-27', name: 'Ved Bendre', email: 'ved.bendre@student.bishopspune.edu', phone: '+91 77704 22222', role: 'student', institutionId: 'inst-10' },
  { id: 'user-student-28', name: 'Sara Khan', email: 'sara.khan@student.dpspune.edu', phone: '+91 77704 33333', role: 'student', institutionId: 'inst-11' },
  { id: 'user-student-29', name: 'Mihir Kale', email: 'mihir.kale@student.vikhepatil.edu', phone: '+91 77704 44444', role: 'student', institutionId: 'inst-12' },
  { id: 'user-student-30', name: 'Riya Bendre', email: 'riya.bendre@student.bishopspune.edu', phone: '+91 77704 55555', role: 'student', institutionId: 'inst-10' },
  { id: 'user-student-31', name: 'Kabir Shah', email: 'kabir.shah@student.bharatischool.edu', phone: '+91 77704 66666', role: 'student', institutionId: 'inst-9' }
);

// ─────────────────────────────────────────────
// STUDENTS
// ─────────────────────────────────────────────
export const mockStudents: Student[] = [
  { userId: 'user-student-1', rollNumber: 'MIT-2024-CS-042', parentId: 'user-parent-1', currentStop: 'Wakad Bridge', rewardsPoints: 120, institutionId: 'inst-1', busId: 'bus-1' },
  { userId: 'user-student-2', rollNumber: 'MIT-2024-IT-108', parentId: 'user-parent-2', currentStop: 'Kothrud Depot', rewardsPoints: 85, institutionId: 'inst-1', busId: 'bus-3' },
  { userId: 'user-student-3', rollNumber: 'SIU-2024-MBA-021', parentId: 'user-parent-3', currentStop: 'Swargate', rewardsPoints: 200, institutionId: 'inst-2', busId: 'bus-6' },
  { userId: 'user-student-4', rollNumber: 'COEP-2024-MECH-055', parentId: 'user-parent-4', currentStop: 'Kalyani Nagar', rewardsPoints: 65, institutionId: 'inst-3', busId: 'bus-7' },
  { userId: 'user-student-5', rollNumber: 'FER-2024-BA-034', parentId: 'user-parent-5', currentStop: 'Deccan Gymkhana', rewardsPoints: 150, institutionId: 'inst-4', busId: 'bus-3' },
  { userId: 'user-student-6', rollNumber: 'VIT-2024-CS-078', parentId: 'user-parent-6', currentStop: 'NIBM Road', rewardsPoints: 95, institutionId: 'inst-5', busId: 'bus-8' },
  { userId: 'user-student-7', rollNumber: 'DYP-2024-MED-012', parentId: 'user-parent-7', currentStop: 'Baner Road Junction', rewardsPoints: 40, institutionId: 'inst-6', busId: 'bus-2' },
  { userId: 'user-student-8', rollNumber: 'IND-2024-CIVIL-067', parentId: 'user-parent-8', currentStop: 'Ravet Bridge', rewardsPoints: 175, institutionId: 'inst-7', busId: 'bus-4' },
  { userId: 'user-student-9', rollNumber: 'MOD-2024-COM-089', parentId: 'user-parent-9', currentStop: 'Kondhwa Budruk', rewardsPoints: 60, institutionId: 'inst-8', busId: 'bus-8' },
  { userId: 'user-student-10', rollNumber: 'MIT-2024-ENTC-099', parentId: 'user-parent-10', currentStop: 'Hinjewadi Phase 1', rewardsPoints: 220, institutionId: 'inst-1', busId: 'bus-1' },
  { userId: 'user-student-11', rollNumber: 'MIT-2024-CS-115', parentId: 'user-parent-1', currentStop: 'Balewadi High Street', rewardsPoints: 80, institutionId: 'inst-1', busId: 'bus-1' },
  { userId: 'user-student-12', rollNumber: 'SIU-2024-LAW-033', parentId: 'user-parent-3', currentStop: 'FC Road', rewardsPoints: 130, institutionId: 'inst-2', busId: 'bus-6' },
  { userId: 'user-student-13', rollNumber: 'COEP-2024-CS-071', parentId: 'user-parent-4', currentStop: 'Yerawada Jail Chowk', rewardsPoints: 90, institutionId: 'inst-3', busId: 'bus-7' },
  { userId: 'user-student-14', rollNumber: 'FER-2024-BSC-022', parentId: 'user-parent-5', currentStop: 'Karve Nagar', rewardsPoints: 55, institutionId: 'inst-4', busId: 'bus-3' },
  { userId: 'user-student-15', rollNumber: 'VIT-2024-MECH-044', parentId: 'user-parent-6', currentStop: 'Wanowrie Market', rewardsPoints: 110, institutionId: 'inst-5', busId: 'bus-8' },
  { userId: 'user-student-16', rollNumber: 'DYP-2024-DEN-009', parentId: 'user-parent-7', currentStop: 'Wakad Datta Mandir', rewardsPoints: 35, institutionId: 'inst-6', busId: 'bus-2' },
  { userId: 'user-student-17', rollNumber: 'IND-2024-CS-088', parentId: 'user-parent-8', currentStop: 'Pimpri Station', rewardsPoints: 145, institutionId: 'inst-7', busId: 'bus-4' },
  { userId: 'user-student-18', rollNumber: 'MOD-2024-SCI-056', parentId: 'user-parent-9', currentStop: 'Fatima Nagar', rewardsPoints: 70, institutionId: 'inst-8', busId: 'bus-8' },
  { userId: 'user-student-19', rollNumber: 'MIT-2024-CS-201', parentId: 'user-parent-10', currentStop: 'Rajiv Gandhi Infotech Park Gate', rewardsPoints: 190, institutionId: 'inst-1', busId: 'bus-1' },
  { userId: 'user-student-20', rollNumber: 'SIU-2024-BBA-045', parentId: 'user-parent-2', currentStop: 'Katraj Bus Stand', rewardsPoints: 115, institutionId: 'inst-2', busId: 'bus-6' },
  { userId: 'user-student-21', rollNumber: 'COEP-2024-EE-063', parentId: 'user-parent-3', currentStop: 'Sangamwadi', rewardsPoints: 75, institutionId: 'inst-3', busId: 'bus-7' },
  { userId: 'user-student-22', rollNumber: 'FER-2024-ARTS-038', parentId: 'user-parent-4', currentStop: 'Sinhagad Road', rewardsPoints: 50, institutionId: 'inst-4', busId: 'bus-3' },
  { userId: 'user-student-23', rollNumber: 'VIT-2024-IT-091', parentId: 'user-parent-5', currentStop: 'NIBM Road', rewardsPoints: 160, institutionId: 'inst-5', busId: 'bus-8' },
  { userId: 'user-student-24', rollNumber: 'DYP-2024-NUR-018', parentId: 'user-parent-6', currentStop: 'Baner Road Junction', rewardsPoints: 25, institutionId: 'inst-6', busId: 'bus-2' },
  { userId: 'user-student-25', rollNumber: 'MOD-2024-COM-102', parentId: 'user-parent-10', currentStop: 'Kondhwa Budruk', rewardsPoints: 98, institutionId: 'inst-8', busId: 'bus-8' },
];

mockStudents.push(
  { userId: 'user-student-26', rollNumber: 'BVS-2026-08-014', parentId: 'user-parent-11', currentStop: 'Katraj Bus Stand', rewardsPoints: 72, institutionId: 'inst-9', busId: 'bus-14' },
  { userId: 'user-student-27', rollNumber: 'BSP-2026-07-021', parentId: 'user-parent-12', currentStop: 'Camp MG Road', rewardsPoints: 64, institutionId: 'inst-10', busId: 'bus-15' },
  { userId: 'user-student-28', rollNumber: 'DPS-2026-09-032', parentId: 'user-parent-13', currentStop: 'Kharadi Bypass', rewardsPoints: 91, institutionId: 'inst-11', busId: 'bus-16' },
  { userId: 'user-student-29', rollNumber: 'VPM-2026-10-018', parentId: 'user-parent-14', currentStop: 'Aundh Gaon', rewardsPoints: 53, institutionId: 'inst-12', busId: 'bus-17' },
  { userId: 'user-student-30', rollNumber: 'BSP-2026-06-044', parentId: 'user-parent-12', currentStop: 'Swargate', rewardsPoints: 118, institutionId: 'inst-10', busId: 'bus-15' },
  { userId: 'user-student-31', rollNumber: 'BVS-2026-05-027', parentId: 'user-parent-11', currentStop: 'Sinhagad Road', rewardsPoints: 86, institutionId: 'inst-9', busId: 'bus-14' }
);

// ─────────────────────────────────────────────
// DRIVERS
// ─────────────────────────────────────────────
export const mockDrivers: Driver[] = [
  { userId: 'user-driver-1', safetyScore: 92, tripsCount: 145, complaintsCount: 0, status: 'active', recentRatings: [3, 3, 3, 2, 3] },
  { userId: 'user-driver-2', safetyScore: 78, tripsCount: 112, complaintsCount: 1, status: 'active', recentRatings: [3, 2, 2, 1, 3] },
  { userId: 'user-driver-3', safetyScore: 55, tripsCount: 88, complaintsCount: 4, status: 'active', recentRatings: [1, 2, 1, 1, 2] },
  { userId: 'user-driver-4', safetyScore: 88, tripsCount: 203, complaintsCount: 0, status: 'active', recentRatings: [3, 3, 3, 3, 3] },
  { userId: 'user-driver-5', safetyScore: 71, tripsCount: 98, complaintsCount: 2, status: 'active', recentRatings: [2, 3, 2, 2, 3] },
  { userId: 'user-driver-6', safetyScore: 95, tripsCount: 321, complaintsCount: 0, status: 'active', recentRatings: [3, 3, 3, 3, 3] },
  { userId: 'user-driver-7', safetyScore: 62, tripsCount: 74, complaintsCount: 3, status: 'idle', recentRatings: [2, 1, 2, 2, 1] },
  { userId: 'user-driver-8', safetyScore: 83, tripsCount: 156, complaintsCount: 1, status: 'active', recentRatings: [3, 3, 2, 3, 3] },
];

// ─────────────────────────────────────────────
// BUSES (13 buses)
// ─────────────────────────────────────────────
export const mockBuses: Bus[] = [
  {
    id: 'bus-1', busNumber: 'MH-12-AB-1082', driverId: 'user-driver-1',
    routeId: 'route-1', currentStatus: 'active', currentOccupancy: 38, capacity: 50,
    latitude: 18.5912, longitude: 73.7389, heading: 45, lastUpdated: new Date().toISOString(),
    routeProgress: 0.1, direction: 1, institutionId: 'inst-1',
  },
  {
    id: 'bus-2', busNumber: 'MH-12-CD-2544', driverId: 'user-driver-2',
    routeId: 'route-2', currentStatus: 'active', currentOccupancy: 46, capacity: 50,
    latitude: 18.6045, longitude: 73.7582, heading: 180, lastUpdated: new Date().toISOString(),
    routeProgress: 0.3, direction: 1, institutionId: 'inst-1',
  },
  {
    id: 'bus-3', busNumber: 'MH-12-EF-0941', driverId: 'user-driver-3',
    routeId: 'route-3', currentStatus: 'active', currentOccupancy: 22, capacity: 50,
    latitude: 18.5074, longitude: 73.8077, heading: 270, lastUpdated: new Date().toISOString(),
    routeProgress: 0.5, direction: 1, institutionId: 'inst-1',
  },
  {
    id: 'bus-4', busNumber: 'MH-12-GH-3310', driverId: 'user-driver-4',
    routeId: 'route-4', currentStatus: 'active', currentOccupancy: 31, capacity: 50,
    latitude: 18.6289, longitude: 73.8012, heading: 90, lastUpdated: new Date().toISOString(),
    routeProgress: 0.2, direction: 1, institutionId: 'inst-1',
  },
  {
    id: 'bus-5', busNumber: 'MH-12-IJ-7721', driverId: 'user-driver-5',
    routeId: 'route-5', currentStatus: 'active', currentOccupancy: 18, capacity: 50,
    latitude: 18.5089, longitude: 73.9267, heading: 120, lastUpdated: new Date().toISOString(),
    routeProgress: 0.15, direction: 1, institutionId: 'inst-1',
  },
  {
    id: 'bus-6', busNumber: 'MH-12-KL-4456', driverId: 'user-driver-6',
    routeId: 'route-6', currentStatus: 'active', currentOccupancy: 42, capacity: 54,
    latitude: 18.4535, longitude: 73.8679, heading: 30, lastUpdated: new Date().toISOString(),
    routeProgress: 0.25, direction: 1, institutionId: 'inst-2',
  },
  {
    id: 'bus-7', busNumber: 'MH-12-MN-8823', driverId: 'user-driver-7',
    routeId: 'route-7', currentStatus: 'active', currentOccupancy: 28, capacity: 44,
    latitude: 18.5491, longitude: 73.8890, heading: 210, lastUpdated: new Date().toISOString(),
    routeProgress: 0.35, direction: 1, institutionId: 'inst-3',
  },
  {
    id: 'bus-8', busNumber: 'MH-12-PQ-5512', driverId: 'user-driver-8',
    routeId: 'route-8', currentStatus: 'active', currentOccupancy: 35, capacity: 48,
    latitude: 18.4745, longitude: 73.8934, heading: 330, lastUpdated: new Date().toISOString(),
    routeProgress: 0.4, direction: 1, institutionId: 'inst-5',
  },
  {
    id: 'bus-9', busNumber: 'MH-12-RS-1199', driverId: 'user-driver-1',
    routeId: 'route-1', currentStatus: 'idle', currentOccupancy: 0, capacity: 50,
    latitude: 18.6753, longitude: 73.8297, heading: 0, lastUpdated: new Date().toISOString(),
    routeProgress: 1.0, direction: -1, institutionId: 'inst-1',
  },
  {
    id: 'bus-10', busNumber: 'MH-12-TU-6634', driverId: 'user-driver-2',
    routeId: 'route-2', currentStatus: 'active', currentOccupancy: 39, capacity: 50,
    latitude: 18.5456, longitude: 73.7891, heading: 45, lastUpdated: new Date().toISOString(),
    routeProgress: 0.6, direction: 1, institutionId: 'inst-1',
  },
  {
    id: 'bus-11', busNumber: 'MH-12-VW-9967', driverId: 'user-driver-4',
    routeId: 'route-5', currentStatus: 'maintenance', currentOccupancy: 0, capacity: 50,
    latitude: 18.5500, longitude: 73.9000, heading: 0, lastUpdated: new Date().toISOString(),
    routeProgress: 0, direction: 1, institutionId: 'inst-1',
  },
  {
    id: 'bus-12', busNumber: 'MH-12-XY-3345', driverId: 'user-driver-5',
    routeId: 'route-6', currentStatus: 'active', currentOccupancy: 24, capacity: 44,
    latitude: 18.5000, longitude: 73.8600, heading: 60, lastUpdated: new Date().toISOString(),
    routeProgress: 0.5, direction: 1, institutionId: 'inst-4',
  },
  {
    id: 'bus-13', busNumber: 'MH-12-ZA-8891', driverId: 'user-driver-6',
    routeId: 'route-7', currentStatus: 'active', currentOccupancy: 33, capacity: 48,
    latitude: 18.5300, longitude: 73.8600, heading: 270, lastUpdated: new Date().toISOString(),
    routeProgress: 0.7, direction: 1, institutionId: 'inst-6',
  },
];

mockBuses.push(
  {
    id: 'bus-14', busNumber: 'MH-12-BA-4720', driverId: 'user-driver-3',
    routeId: 'route-6', currentStatus: 'active', currentOccupancy: 29, capacity: 46,
    latitude: 18.4575, longitude: 73.8553, heading: 20, lastUpdated: new Date().toISOString(),
    routeProgress: 0.18, direction: 1, institutionId: 'inst-9',
  },
  {
    id: 'bus-15', busNumber: 'MH-12-BP-2190', driverId: 'user-driver-4',
    routeId: 'route-3', currentStatus: 'active', currentOccupancy: 34, capacity: 48,
    latitude: 18.5146, longitude: 73.8786, heading: 75, lastUpdated: new Date().toISOString(),
    routeProgress: 0.44, direction: 1, institutionId: 'inst-10',
  },
  {
    id: 'bus-16', busNumber: 'MH-12-DP-6631', driverId: 'user-driver-8',
    routeId: 'route-5', currentStatus: 'active', currentOccupancy: 41, capacity: 52,
    latitude: 18.5590, longitude: 73.9069, heading: 140, lastUpdated: new Date().toISOString(),
    routeProgress: 0.31, direction: 1, institutionId: 'inst-11',
  },
  {
    id: 'bus-17', busNumber: 'MH-12-VP-9044', driverId: 'user-driver-6',
    routeId: 'route-2', currentStatus: 'idle', currentOccupancy: 0, capacity: 44,
    latitude: 18.5672, longitude: 73.7774, heading: 0, lastUpdated: new Date().toISOString(),
    routeProgress: 0.0, direction: 1, institutionId: 'inst-12',
  }
);

// ─────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────
export const mockNotifications: Notification[] = [
  {
    id: 'notif-1', userId: 'user-parent-1', title: 'Child Boarded Bus',
    message: 'Rahul boarded Bus MH-12-AB-1082 at 8:02 AM at Wakad Bridge.',
    type: 'check_in', read: false, timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-2', userId: 'user-admin-1', title: 'Exam Day Smart Mode Activated',
    message: 'Exam Day mode enabled. Shift schedule starts 30 minutes earlier.',
    type: 'exam', read: false, timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-3', userId: 'user-parent-2', title: 'Bus Delay Alert',
    message: 'Bus MH-12-EF-0941 on Route 3 is running 12 minutes late due to traffic at Deccan.',
    type: 'delay', read: false, timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-4', userId: 'user-admin-2', title: 'Weather Alert: Light Rain',
    message: 'Light rain expected in Pune between 4-6 PM. Dispatch times adjusted.',
    type: 'weather', read: false, timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-5', userId: 'user-parent-3', title: 'Child Boarded Bus',
    message: 'Aarav boarded Bus MH-12-KL-4456 at 7:55 AM at Katraj Bus Stand.',
    type: 'check_in', read: true, timestamp: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  },
];

// ─────────────────────────────────────────────
// INCIDENTS
// ─────────────────────────────────────────────
export const mockIncidents: Incident[] = [
  {
    id: 'inc-1', busId: 'bus-3', busNumber: 'MH-12-EF-0941',
    type: 'harsh_brake', speed: 58.4,
    latitude: 18.5158, longitude: 73.8421,
    timestamp: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
  },
  {
    id: 'inc-2', busId: 'bus-2', busNumber: 'MH-12-CD-2544',
    type: 'phone_usage', speed: 34.0,
    latitude: 18.5598, longitude: 73.7756,
    timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
  },
  {
    id: 'inc-3', busId: 'bus-7', busNumber: 'MH-12-MN-8823',
    type: 'overspeeding', speed: 72.1,
    latitude: 18.5491, longitude: 73.8890,
    timestamp: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
  },
  {
    id: 'inc-4', busId: 'bus-5', busNumber: 'MH-12-IJ-7721',
    type: 'sudden_stop', speed: 45.0,
    latitude: 18.5523, longitude: 73.9412,
    timestamp: new Date(Date.now() - 200 * 60 * 1000).toISOString(),
  },
];
