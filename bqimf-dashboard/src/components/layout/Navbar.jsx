import React from 'react';
import { MdMenu, MdAccountCircle, MdLogout } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAdmin } = useAuth();
  const isUserPortal = location.pathname.includes('/user-portal');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 bg-white border-b border-gray-200 z-30 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 -mb-px">
          {/* Header left */}
          <div className="flex items-center">
            {/* Hamburger button */}
            <button
              className="text-gray-500 hover:text-gray-600 lg:hidden"
              aria-controls="sidebar"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <span className="sr-only">Open sidebar</span>
              <MdMenu size={24} />
            </button>
            <div className="hidden lg:block ml-4 text-gray-800 font-semibold text-lg">
              {isUserPortal ? 'IoV Personal Security Portal' : 'IoV Security Administration'}
            </div>
          </div>

          {/* Header right */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 py-1 px-2 rounded-md transition duration-200 border border-transparent hover:border-gray-200">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-gray-800">
                  {user?.full_name || 'Loading...'}
                </p>
                <p className="text-xs text-gray-500">
                  {isAdmin ? 'System Admin' : 'Vehicle Owner'}
                </p>
              </div>
              <MdAccountCircle size={32} className="text-gray-400" />
            </div>
            
            <button 
              onClick={handleLogout}
              className="text-gray-400 flex items-center justify-center hover:bg-red-50 hover:text-red-500 h-10 w-10 rounded-full transition-colors"
              title="Logout"
            >
              <MdLogout size={20} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
