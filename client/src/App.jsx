import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import CitizenLayout from './layouts/CitizenLayout';
import LawyerLayout from './layouts/LawyerLayout';
import AdminLayout from './layouts/AdminLayout';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import Loader from './components/Loader';

// Pages (Lazy Loaded for Performance)
const Home = React.lazy(() => import('./pages/Home'));
const About = React.lazy(() => import('./pages/About'));
const Contact = React.lazy(() => import('./pages/Contact'));
const CitizenDashboard = React.lazy(() => import('./pages/CitizenDashboard'));
const CitizenAppointments = React.lazy(() => import('./pages/CitizenAppointments'));
const Calendar = React.lazy(() => import('./pages/Calendar'));
const AppointmentDetail = React.lazy(() => import('./pages/AppointmentDetail'));
const GlobalSearch = React.lazy(() => import('./pages/GlobalSearch'));
const Messages = React.lazy(() => import('./pages/Messages'));
const MyLegalMatters = React.lazy(() => import('./pages/MyLegalMatters'));
const LegalMatterDetail = React.lazy(() => import('./pages/LegalMatterDetail'));
const CourtOrders = React.lazy(() => import('./pages/CourtOrders'));
const VideoCall = React.lazy(() => import('./pages/VideoCall'));
const VideoConsultations = React.lazy(() => import('./pages/VideoConsultations'));
const Documents = React.lazy(() => import('./pages/Documents'));
const AIAssistant = React.lazy(() => import('./pages/AIAssistant'));
const DocumentExplanation = React.lazy(() => import('./pages/DocumentExplanation'));
const LegalResearch = React.lazy(() => import('./pages/LegalResearch'));
const LawyerDashboard = React.lazy(() => import('./pages/LawyerDashboard'));
const ClientDirectory = React.lazy(() => import('./pages/ClientDirectory'));
const ClientDetail = React.lazy(() => import('./pages/ClientDetail'));
const AssignedMatters = React.lazy(() => import('./pages/AssignedMatters'));
const LawyerProfile = React.lazy(() => import('./pages/LawyerProfile'));
const LawyerAppointments = React.lazy(() => import('./pages/LawyerAppointments'));
const LawyerOnboarding = React.lazy(() => import('./pages/LawyerOnboarding'));
const LawyerDirectory = React.lazy(() => import('./pages/LawyerDirectory'));
const LawyerDetail = React.lazy(() => import('./pages/LawyerDetail'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const LawyerVerification = React.lazy(() => import('./pages/LawyerVerification'));
const ReviewModeration = React.lazy(() => import('./pages/ReviewModeration'));
const SavedLawyers = React.lazy(() => import('./pages/SavedLawyers'));
const AccountSecurity = React.lazy(() => import('./pages/AccountSecurity'));
const Profile = React.lazy(() => import('./pages/Profile'));
const SharedDocuments = React.lazy(() => import('./pages/SharedDocuments'));
const NotFound = React.lazy(() => import('./pages/NotFound'));
const ForgotPassword = React.lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = React.lazy(() => import('./pages/ResetPassword'));
const Login = React.lazy(() => import('./pages/Login'));
const Register = React.lazy(() => import('./pages/Register'));

import FloatingChatbot from './components/FloatingChatbot';
import './styles/index.css';

function App() {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <AuthProvider>
          <Router>
            <FloatingChatbot />
            <Suspense fallback={<Loader fullScreen />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<MainLayout />}>
                  <Route index element={<Home />} />
                  <Route path="about" element={<About />} />
                  <Route path="contact" element={<Contact />} />
                  <Route path="lawyers" element={<LawyerDirectory />} />
                  <Route path="lawyers/:id" element={<LawyerDetail />} />
                  
                  {/* Protected Profile Route that doesn't need sidebars */}
                  <Route 
                    path="profile" 
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    } 
                  />
                </Route>
                
                {/* Auth Routes */}
                <Route path="/" element={<AuthLayout />}>
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />
                  <Route path="forgot-password" element={<ForgotPassword />} />
                  <Route path="reset-password/:token" element={<ResetPassword />} />
                </Route>

                {/* Citizen Routes */}
                <Route 
                  path="/citizen" 
                  element={
                    <ProtectedRoute allowedRoles={['citizen']}>
                      <CitizenLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<CitizenDashboard />} />
                  <Route path="calendar" element={<Calendar />} />
                  <Route path="appointments" element={<CitizenAppointments />} />
                  <Route path="search" element={<GlobalSearch />} />
                  <Route path="messages" element={<Messages />} />
                  <Route path="video-consultations" element={<VideoConsultations />} />
                  <Route path="appointments/:id" element={<AppointmentDetail />} />
                  <Route path="legal-matters" element={<MyLegalMatters />} />
                  <Route path="legal-matters/:id" element={<LegalMatterDetail />} />
                  <Route path="court-orders" element={<CourtOrders />} />
                  <Route path="documents" element={<Documents />} />
                  <Route path="ai-assistant" element={<AIAssistant />} />
                  <Route path="ai-explain" element={<DocumentExplanation />} />
                  <Route path="research" element={<LegalResearch />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="saved-lawyers" element={<SavedLawyers />} />
                  <Route path="security" element={<AccountSecurity />} />
                  <Route path="video-call/:caseId" element={<VideoCall />} />
                </Route>

                {/* Lawyer Routes */}
                <Route 
                  path="/lawyer/onboarding" 
                  element={
                    <ProtectedRoute allowedRoles={['lawyer']}>
                      <LawyerOnboarding />
                    </ProtectedRoute>
                  }
                />
                {/* Lawyer Workspace Routes */}
                <Route 
                  path="/lawyer" 
                  element={
                    <ProtectedRoute allowedRoles={['lawyer']}>
                      <LawyerLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<LawyerDashboard />} />
                  <Route path="calendar" element={<Calendar />} />
                  <Route path="appointments" element={<LawyerAppointments />} />
                  <Route path="search" element={<GlobalSearch />} />
                  <Route path="messages" element={<Messages />} />
                  <Route path="video-consultations" element={<VideoConsultations />} />
                  <Route path="appointments/:id" element={<AppointmentDetail />} />
                  <Route path="clients" element={<ClientDirectory />} />
                  <Route path="clients/:id" element={<ClientDetail />} />
                  <Route path="matters" element={<AssignedMatters />} />
                  <Route path="matters/:id" element={<LegalMatterDetail />} />
                  <Route path="shared-documents" element={<SharedDocuments />} />
                  <Route path="profile" element={<LawyerProfile />} />
                  <Route path="video-call/:caseId" element={<VideoCall />} />
                </Route>
                {/* Admin Routes */}
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="lawyer-verification" element={<LawyerVerification />} />
                  <Route path="review-moderation" element={<ReviewModeration />} />
                </Route>

                {/* 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </Router>
        </AuthProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
}

export default App;
