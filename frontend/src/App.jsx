import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import api from './api/axiosConfig'; 

// Components & Pages
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Post from './pages/Post';
import Groups from './pages/Groups';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { Loader2 } from 'lucide-react';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import Compare from './pages/Compare';
import Leaderboard from './pages/Leaderboard';
import Search from './pages/Search';
import Notifications from './pages/Notifications';
import Chat from './pages/Chat';
import Create from './pages/Create';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // null = loading state
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      // 1. Check if we even have a reason to believe the user is logged in
      const wasLogged = localStorage.getItem('isAuthenticated') === 'true';

      if (!wasLogged) {
        setIsAuthenticated(false);
        return;
      }

      // 2. If localStorage says true, verify with the server
      try {
        const res = await api.get('/auth/me');
        
        // Success: User is valid
        setUser(res.data.user);
        setIsAuthenticated(true);
        localStorage.setItem('isAuthenticated', 'true');
      } catch (err) {
        // Silent failure: Token is dead, or server is down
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
        
        {/* Cleaned up classes below: 
            1. Removed 'pb-28' (no longer needed without mobile bottom nav)
            2. Removed 'md:' prefix from 'ml-20' so it applies to all screens
        */}
        <main className={`flex-1 h-screen overflow-y-auto scrollbar-hide transition-all duration-500 
          ${isAuthenticated ? 'ml-20' : ''}`}>
          
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/login" 
              element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />} 
            />
            <Route 
              path="/signup" 
              element={!isAuthenticated ? <Signup /> : <Navigate to="/" replace />} 
            />
            <Route 
              path="/reset-password" 
              element={!isAuthenticated ? <ResetPassword /> : <Navigate to="/" replace />} 
            />
            
            {/* Protected Routes */}
            <Route 
              path="/" 
              element={isAuthenticated ? <Home /> : <Navigate to="/login" replace />} 
            />
            <Route 
              path="/post" 
              element={isAuthenticated ? <Post /> : <Navigate to="/login" replace />} 
            />
            <Route
              path="/upload"
              element={<Navigate to="/post" replace />}
            />
            <Route 
              path="/groups" 
              element={isAuthenticated ? <Groups /> : <Navigate to="/login" replace />} 
            />
            <Route
              path="/profile"
              element={isAuthenticated ? <Profile /> : <Navigate to="/login" replace />}
            />
            <Route
              path="/compare"
              element={isAuthenticated ? <Compare /> : <Navigate to="/login" replace />}
            />
            <Route
              path="/leaderboard"
              element={isAuthenticated ? <Leaderboard /> : <Navigate to="/login" replace />}
            />
            <Route
              path="/search"
              element={isAuthenticated ? <Search /> : <Navigate to="/login" replace />}
            />
            <Route
              path="/notifications"
              element={isAuthenticated ? <Notifications /> : <Navigate to="/login" replace />}
            />
            <Route
              path="/chat"
              element={isAuthenticated ? <Chat /> : <Navigate to="/login" replace />}
            />
            <Route
              path="/create"
              element={isAuthenticated ? <Create /> : <Navigate to="/login" replace />}
            />
            
            {/* Catch-all */}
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