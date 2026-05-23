import { useState } from 'react';
import { useAppState } from './hooks/useAppState';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import StudentDashboard from './pages/StudentDashboard';
import ParentDashboard from './pages/ParentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import type { AppRole } from './lib/auth';

type AppView = 'landing' | 'login' | 'dashboard';

export default function App() {
  const { user, role, isAuthenticated, logout } = useAuth();
  const [view, setView] = useState<AppView>('landing');
  const [loginRole, setLoginRole] = useState<AppRole>('student');

  const app = useAppState(user?.id ?? null, role);

  const {
    buses,
    routes,
    students,
    drivers,
    notifications,
    incidents,
    checkIns,
    sosAlerts,
    examDayMode,
    weatherAlert,
    systemLog,
    getActiveStudentDetails,
    checkInStudent,
    triggerSOS,
    resolveSOS,
    submitDriverRating,
    toggleExamDayMode,
    setSystemWeatherAlert,
    markNotificationAsRead,
    dataSource,
    backendReady,
    supabaseConfigured,
    busConditionReports,
    lateBusAlerts,
    demandPredictions,
    reportBusCondition,
    resolveBusCondition,
    updateRealBusGps,
  } = app;

  const handleLogout = () => {
    logout();
    setView('landing');
  };

  const { student: activeStudent, user: activeUser } = getActiveStudentDetails();

  if (view === 'landing') {
    return (
      <LandingPage
        onLogin={(r) => {
          setLoginRole(r);
          setView('login');
        }}
      />
    );
  }

  if (view === 'login' || !isAuthenticated) {
    return (
      <LoginPage
        initialRole={loginRole}
        onBack={() => setView('landing')}
        onSuccess={() => setView('dashboard')}
      />
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
      <Navbar
        userName={user?.name ?? 'User'}
        userId={user?.id ?? ''}
        currentRole={role!}
        notifications={notifications}
        onMarkRead={markNotificationAsRead}
        weatherAlert={weatherAlert}
        examDayMode={examDayMode}
        onLogout={handleLogout}
        dataSource={dataSource}
        backendReady={backendReady}
      />

      <main className="flex-grow">
        {role === 'student' && activeStudent && activeUser && (
          <StudentDashboard
            buses={buses}
            routes={routes}
            student={activeStudent}
            user={activeUser}
                onCheckIn={(busId, stop, sid) => checkInStudent(busId, stop, sid)}
            onTriggerSOS={triggerSOS}
            onSubmitRating={submitDriverRating}
            checkIns={checkIns}
            sosAlerts={sosAlerts}
            lateBusAlerts={lateBusAlerts}
            onReportCondition={(busId, cat, desc, photoUrl) =>
              reportBusCondition(busId, cat, desc, user!.id, user!.name, photoUrl)
            }
          />
        )}

        {role === 'parent' && user && (
          <ParentDashboard
            buses={buses}
            routes={routes}
            students={students}
            parentId={user.id}
            checkIns={checkIns}
            sosAlerts={sosAlerts}
            lateBusAlerts={lateBusAlerts}
          />
        )}

        {role === 'admin' && (
          <AdminDashboard
            buses={buses}
            routes={routes}
            drivers={drivers}
            incidents={incidents}
            sosAlerts={sosAlerts}
            checkIns={checkIns}
            onResolveSOS={resolveSOS}
            examDayMode={examDayMode}
            onToggleExamMode={toggleExamDayMode}
            weatherAlert={weatherAlert}
            onSetWeatherAlert={setSystemWeatherAlert}
            systemLog={systemLog}
            busConditionReports={busConditionReports}
            lateBusAlerts={lateBusAlerts}
            demandPredictions={demandPredictions}
            onResolveCondition={resolveBusCondition}
            supabaseConfigured={supabaseConfigured}
            dataSource={dataSource}
            students={students}
            onConductorCheckIn={(busId, stop, sid) => checkInStudent(busId, stop, sid)}
            onGpsUpdate={updateRealBusGps}
          />
        )}
      </main>
    </div>
  );
}
