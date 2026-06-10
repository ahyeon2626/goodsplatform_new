import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, LogOut, User, BookOpen, BarChart3, Star } from 'lucide-react';

function Header({ username, onLogout }) {
  const location = useLocation();
  
  const isActive = (path) => location.pathname === path;
  
  return (
    <header className="bg-white/80 backdrop-blur-md shadow-soft sticky top-0 z-50 border-b border-primary-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <Sparkles className="w-8 h-8 text-primary-500 group-hover:text-primary-600 transition-all duration-300 group-hover:rotate-12" />
              <div className="absolute inset-0 bg-primary-500 opacity-20 blur-lg group-hover:opacity-30 transition-opacity"></div>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-display font-bold text-gradient">
                Momentfolio
              </span>
              <span className="text-xs text-gray-500 font-medium -mt-1">순간을 담다</span>
            </div>
          </Link>
          
          {username && (
            <div className="flex items-center space-x-6">
              <nav className="hidden md:flex items-center space-x-2">
                <Link 
                  to="/select" 
                  className={`px-4 py-2.5 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 ${
                    isActive('/select') 
                      ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-soft' 
                      : 'text-gray-700 hover:bg-primary-50 hover:text-primary-600'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>취향 선택</span>
                </Link>
                <Link 
                  to="/profile" 
                  className={`px-4 py-2.5 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 ${
                    isActive('/profile') 
                      ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-soft' 
                      : 'text-gray-700 hover:bg-primary-50 hover:text-primary-600'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>취향 분석</span>
                </Link>
                <Link 
                  to="/recommendations" 
                  className={`px-4 py-2.5 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 ${
                    isActive('/recommendations') 
                      ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-soft' 
                      : 'text-gray-700 hover:bg-primary-50 hover:text-primary-600'
                  }`}
                >
                  <Star className="w-4 h-4" />
                  <span>추천받기</span>
                </Link>
              </nav>
              
              <div className="flex items-center space-x-3 border-l border-primary-200 pl-4">
                <div className="flex items-center space-x-2.5 px-3 py-2 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-secondary-500 flex items-center justify-center text-white font-semibold text-sm">
                    {username.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-semibold text-gray-800">{username}</span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2.5 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-300"
                  title="로그아웃"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
