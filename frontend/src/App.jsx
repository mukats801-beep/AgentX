import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';

import DashboardLayout from './components/DashboardLayout';
import DashboardOverview from './pages/DashboardOverview';
import Vitals from './pages/Vitals';
import Logs from './pages/Logs';
import Medications from './pages/Medications';
import AddVitals from './pages/AddVitals';
import AddDiabetes from './pages/AddDiabetes';
import AddThyroid from './pages/AddThyroid';
import AddMedication from './pages/AddMedication';
import Challenges from './pages/Challenges';

// Protect private routes
const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <DashboardLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<DashboardOverview />} />
            <Route path="vitals" element={<Vitals />} />
            <Route path="vitals/add" element={<AddVitals />} />
            <Route path="logs" element={<Logs />} />
            <Route path="logs/add-diabetes" element={<AddDiabetes />} />
            <Route path="logs/add-thyroid" element={<AddThyroid />} />
            <Route path="medications" element={<Medications />} />
            <Route path="medications/add" element={<AddMedication />} />
            <Route path="challenges" element={<Challenges />} />
          </Route>
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
