import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { SavedProvider } from './context/SavedContext';
import { TripProvider } from './context/TripContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { CreateTripModal } from './components/destination/CreateTripModal';

import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { CityDetailPage } from './pages/CityDetailPage';
import { TripsPage } from './pages/TripsPage';
import { TripBuilderPage } from './pages/TripBuilderPage';
import { SharedTripPage } from './pages/SharedTripPage';
import { SavedPage } from './pages/SavedPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { CalendarPage } from './pages/CalendarPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

import './styles/global.css';

export function App() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [defaultCityId, setDefaultCityId] = useState<string | undefined>(undefined);

  const handleOpenCreateTrip = (cityId?: string) => {
    setDefaultCityId(cityId);
    setCreateModalOpen(true);
  };

  return (
    <AuthProvider>
      <CurrencyProvider>
        <SavedProvider>
          <TripProvider>
            <Router>
              <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                <Navbar onOpenCreateTrip={() => handleOpenCreateTrip()} />

                <main className="main-content">
                  <Routes>
                    <Route
                      path="/"
                      element={<HomePage onOpenCreateTrip={() => handleOpenCreateTrip()} />}
                    />
                    <Route path="/explore" element={<ExplorePage />} />
                    <Route
                      path="/city/:cityId"
                      element={
                        <CityDetailPage
                          onOpenCreateTrip={(cityId) => handleOpenCreateTrip(cityId)}
                        />
                      }
                    />
                    <Route
                      path="/trips"
                      element={
                        <ProtectedRoute>
                          <TripsPage onOpenCreateTrip={() => handleOpenCreateTrip()} />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/calendar"
                      element={
                        <ProtectedRoute>
                          <CalendarPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute>
                          <AdminDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/trip/:tripId"
                      element={
                        <ProtectedRoute>
                          <TripBuilderPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="/share/:shareCode" element={<SharedTripPage />} />
                    <Route
                      path="/saved"
                      element={
                        <ProtectedRoute>
                          <SavedPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/signup" element={<SignUpPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </main>

                <Footer />

                <CreateTripModal
                  isOpen={createModalOpen}
                  onClose={() => setCreateModalOpen(false)}
                  defaultCityId={defaultCityId}
                />
              </div>
            </Router>
          </TripProvider>
        </SavedProvider>
      </CurrencyProvider>
    </AuthProvider>
  );
}

export default App;
