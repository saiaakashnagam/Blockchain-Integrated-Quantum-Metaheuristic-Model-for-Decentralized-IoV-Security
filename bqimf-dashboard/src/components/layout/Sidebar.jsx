import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  MdDashboard, MdFileUpload, MdComputer, MdBuild, 
  MdOutlineSecurity, MdPrivacyTip, MdLock, 
  MdOutlineViewList, MdBarChart, MdClose, MdPerson
} from 'react-icons/md';
import clsx from 'clsx';
import { useAuth } from '../../context/AuthContext';

const adminItems = [
  { name: 'Admin Dashboard', path: '/dashboard', icon: MdDashboard },
  { name: 'Dataset Upload', path: '/upload', icon: MdFileUpload },
  { name: 'Nodes Management', path: '/nodes', icon: MdComputer },
  { name: 'Preprocessing', path: '/preprocessing', icon: MdBuild },
  { name: 'Trust Optimization', path: '/trust-optimization', icon: MdOutlineSecurity },
  { name: 'Privacy Agreement', path: '/privacy', icon: MdPrivacyTip },
  { name: 'Access Control', path: '/access-control', icon: MdLock },
  { name: 'Blockchain Audit', path: '/audit', icon: MdOutlineViewList },
  { name: 'Results & Comp', path: '/results', icon: MdBarChart },
];

const userItems = [
  { name: 'User Profile', path: '/user-portal', icon: MdPerson },
];

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const { isAdmin } = useAuth();
  const items = isAdmin ? adminItems : userItems;
  
  return (
    <>
      {/* Mobile background overlay */}
      <div 
        className={clsx(
          "fixed inset-0 bg-gray-900 bg-opacity-30 z-40 lg:hidden lg:z-auto transition-opacity duration-200",
          sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        aria-hidden="true"
        onClick={() => setSidebarOpen(false)}
      ></div>

      {/* Sidebar */}
      <div
        className={clsx(
          "flex flex-col absolute z-40 left-0 top-0 lg:static lg:left-auto lg:top-auto lg:translate-x-0 h-screen overflow-y-scroll lg:overflow-y-auto w-64 shrink-0 bg-gray-900 p-4 transition-all duration-200 ease-in-out",
          sidebarOpen ? "translate-x-0" : "-translate-x-64"
        )}
      >
        {/* Sidebar Header */}
        <div className="flex justify-between items-center pr-3 sm:px-2 text-white mb-6 mt-2">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
              BQIMF
            </h1>
          </div>
          <button
            className="lg:hidden text-gray-400 hover:text-gray-200"
            onClick={() => setSidebarOpen(false)}
          >
            <span className="sr-only">Close sidebar</span>
            <MdClose size={24} />
          </button>
        </div>

        {/* Links */}
        <div className="space-y-6">
          <div>
            <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              {isAdmin ? 'Admin Portal' : 'User Portal'}
            </p>
            <ul className="mt-2 space-y-1">
              {items.map((item) => (
                <li key={item.name}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) => clsx(
                      "flex items-center px-3 py-2.5 rounded-lg transition-colors duration-200",
                      isActive ? "bg-gray-800 text-blue-400" : "text-gray-400 hover:text-gray-200 hover:bg-gray-800"
                    )}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className="mr-3 text-xl flex-shrink-0" />
                    <span className="text-sm font-medium">{item.name}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
