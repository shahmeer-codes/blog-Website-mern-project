import React from 'react';
import { Link } from 'react-router-dom';
import ThemeToggle from '../common/ThemeToggle';

const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 w-full bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-6 py-3.5 flex justify-between items-center transition-colors duration-300 shadow-sm shadow-slate-900/5">
      <div className="flex items-center gap-2.5">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <span className="text-base font-bold text-white uppercase">B</span>
          </div>
          <h1 className="text-lg font-black tracking-tight text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
            BlogVerse
          </h1>
        </Link>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-6 mr-4 border-r border-slate-100 dark:border-slate-800 pr-6">
           <Link to="/" className="text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white transition-colors">Home</Link>
           <Link to="/about" className="text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white transition-colors">About Us</Link>
           <Link to="/contact" className="text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white transition-colors">Contact Us</Link>
        </div>
        
        <ThemeToggle />
        
        <Link 
          to="/login" 
          className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white transition-colors font-bold text-[13px] uppercase tracking-wider"
        >
          Login
        </Link>
        <Link 
          to="/signup" 
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-[13px] uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all active:scale-95"
        >
          Sign Up
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
