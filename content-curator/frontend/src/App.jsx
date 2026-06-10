import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import SelectionPage from './pages/SelectionPage';
import ProfilePage from './pages/ProfilePage';
import RecommendationPage from './pages/RecommendationPage';
import Header from './components/Header';

function App() {
  const [userId, setUserId] = useState(null);
  const [username, setUsername] = useState('');

  useEffect(() => {
    // 로컬 스토리지에서 사용자 정보 불러오기
    const storedUserId = localStorage.getItem('userId');
    const storedUsername = localStorage.getItem('username');
    
    if (storedUserId && storedUsername) {
      setUserId(parseInt(storedUserId));
      setUsername(storedUsername);
    }
  }, []);

  const handleLogin = (id, name) => {
    setUserId(id);
    setUsername(name);
    localStorage.setItem('userId', id.toString());
    localStorage.setItem('username', name);
  };

  const handleLogout = () => {
    setUserId(null);
    setUsername('');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
  };

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <Header username={username} onLogout={handleLogout} />
        
        <Routes>
          <Route 
            path="/" 
            element={<HomePage onLogin={handleLogin} userId={userId} />} 
          />
          <Route 
            path="/select" 
            element={
              userId ? <SelectionPage userId={userId} /> : <Navigate to="/" />
            } 
          />
          <Route 
            path="/profile" 
            element={
              userId ? <ProfilePage userId={userId} /> : <Navigate to="/" />
            } 
          />
          <Route 
            path="/recommendations" 
            element={
              userId ? <RecommendationPage userId={userId} /> : <Navigate to="/" />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
