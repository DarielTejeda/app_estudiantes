import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore';
import { MainLayout } from './components/layout/MainLayout';
import { LoginView } from './features/auth/LoginView';
import { ProfileView } from './features/auth/ProfileView';
import { DashboardView } from './features/dashboard/DashboardView';
import { CourseListView } from './features/courses/CourseListView';
import { CourseDetailView } from './features/courses/CourseDetailView';
import { AssignmentListView } from './features/assignments/AssignmentListView';
import { AssignmentDetailView } from './features/assignments/AssignmentDetailView';
import { GradebookView } from './features/grades/GradebookView';
import { CalendarView } from './features/calendar/CalendarView';
import { ForumListView } from './features/forums/ForumListView';
import { MessagingView } from './features/messaging/MessagingView';
import { AdminDashboardView } from './features/admin/AdminDashboardView';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginView />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardView />} />
            <Route path="courses" element={<CourseListView />} />
            <Route path="courses/:sectionId" element={<CourseDetailView />} />
            <Route path="assignments" element={<AssignmentListView />} />
            <Route path="assignments/:assignmentId" element={<AssignmentDetailView />} />
            <Route path="grades" element={<GradebookView />} />
            <Route path="calendar" element={<CalendarView />} />
            <Route path="forums" element={<ForumListView />} />
            <Route path="messages" element={<MessagingView />} />
            <Route path="admin" element={<AdminDashboardView />} />
            <Route path="profile" element={<ProfileView />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};
