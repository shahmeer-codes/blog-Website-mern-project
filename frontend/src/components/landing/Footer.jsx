import React from 'react';

const Footer = () => {
  return (
    <footer className="w-full bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-900 pt-12 pb-6 px-6 mt-10 transition-colors">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
        <div className="col-span-1 md:col-span-1">
          <div className="flex items-center gap-2.5 mb-5 group">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <span className="text-base font-bold text-white uppercase">B</span>
            </div>
            <h2 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">BlogVerse</h2>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium leading-relaxed max-w-xs">
            A premium space for creators and thinkers to share their stories with the world. Explore, learn, and grow with us.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-slate-900 dark:text-white text-[11px] font-black mb-5 uppercase tracking-[2px]">Explore</h3>
          <ul className="space-y-3">
            <li><a href="#" className="text-slate-500 dark:text-slate-400 text-[13px] font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Technology</a></li>
            <li><a href="#" className="text-slate-500 dark:text-slate-400 text-[13px] font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">AI & Robotics</a></li>
            <li><a href="#" className="text-slate-500 dark:text-slate-400 text-[13px] font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Digital Art</a></li>
            <li><a href="#" className="text-slate-500 dark:text-slate-400 text-[13px] font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Travel</a></li>
          </ul>
        </div>

        {/* Company */}
        <div>
          <h3 className="text-slate-900 dark:text-white text-[11px] font-black mb-5 uppercase tracking-[2px]">Company</h3>
          <ul className="space-y-3">
            <li><a href="/about" className="text-slate-500 dark:text-slate-400 text-[13px] font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">About Us</a></li>
            <li><a href="/contact" className="text-slate-500 dark:text-slate-400 text-[13px] font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Contact</a></li>
            <li><a href="/help" className="text-slate-500 dark:text-slate-400 text-[13px] font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Help Center</a></li>
            <li><a href="/login" className="text-slate-500 dark:text-slate-400 text-[13px] font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Admin Login</a></li>
          </ul>
        </div>


      </div>

      <div className="max-w-7xl mx-auto border-t border-slate-100 dark:border-slate-900 pt-6 flex flex-col md:flex-row justify-between items-center text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[2px]">
        <p>© 2026 BlogVerse. Made with ❤️ for creators.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <a href="#" className="hover:text-blue-600 dark:hover:text-white transition-colors">Twitter</a>
          <a href="#" className="hover:text-blue-600 dark:hover:text-white transition-colors">LinkedIn</a>
          <a href="#" className="hover:text-blue-600 dark:hover:text-white transition-colors">GitHub</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
