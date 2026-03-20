import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import api from './api/axiosConfig'; // Ensure the path is correct

// Components & Pages
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Groups from './pages/Groups';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { Loader2 } from 'lucide-react';
import ResetPassword from './pages/ResetPassword';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // null = loading state
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // We use the 'api' instance which has the auto-refresh interceptor logic
        const res = await api.get('/auth/me');
        
        // If this succeeds, the user is valid (either via current or refreshed token)
        setIsAuthenticated(true);
        setUser(res.data.user);
        localStorage.setItem('isAuthenticated', 'true');
      } catch (err) {
        // If 401 occurs and interceptor also fails, the user is definitely logged out
        setIsAuthenticated(false);
        setUser(null);
        localStorage.removeItem('isAuthenticated');
      }
    };

    checkAuth();
  }, []);

  // Show a clean loading spinner while verifying identity
  if (isAuthenticated === null) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[var(--bg)] gap-4">
        <Loader2 className="animate-spin text-[var(--accent)]" size={48} strokeWidth={2} />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 animate-pulse">
          Authenticating...
        </p>
      </div>
    );
  }

  return (
    <Router>
      <div className="flex min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-500">
        {/* Only show Sidebar if authenticated */}
        {isAuthenticated && <Sidebar user={user} />}
        
        <main className={`flex-1 h-screen overflow-y-auto scrollbar-hide transition-all duration-500 
          ${isAuthenticated ? 'md:ml-20' : ''}`}>
          
          <Routes>
            {/* Public Routes: Redirect to Home if already logged in */}
            <Route 
              path="/login" 
              element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />} 
            />
            <Route 
              path="/signup" 
              element={!isAuthenticated ? <Signup /> : <Navigate to="/" replace />} 
            />
            
            {/* Protected Routes: Redirect to Login if not authenticated */}
            <Route 
              path="/" 
              element={isAuthenticated ? <Home /> : <Navigate to="/login" replace />} 
            />
            <Route 
              path="/reset-password" 
              element={!isAuthenticated ? <ResetPassword /> : <Navigate to="/" replace />} 
             />
            <Route 
              path="/upload" 
              element={isAuthenticated ? <Upload /> : <Navigate to="/login" replace />} 
            />
            <Route 
              path="/groups" 
              element={isAuthenticated ? <Groups /> : <Navigate to="/login" replace />} 
            />
            
            {/* Catch-all: Send users to the appropriate start page */}
            <Route 
              path="*" 
              element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />} 
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;