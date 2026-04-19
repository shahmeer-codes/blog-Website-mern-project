import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Sparkles } from 'lucide-react';

const Hero = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="relative isolate px-6 pt-10 lg:px-8 bg-white dark:bg-slate-900 overflow-hidden transition-colors duration-300">
      {/* Background Decor */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
        <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#60a5fa] to-[#2563eb] opacity-10 dark:opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)' }}></div>
      </div>

      <div className="mx-auto max-w-4xl py-16 sm:py-24 lg:py-32 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 mb-8 animate-fade-in transition-all hover:scale-105 cursor-pointer group">
          <Sparkles className="h-4 w-4 text-blue-600 group-hover:rotate-12 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-[3px] text-blue-700 dark:text-blue-400">The Future of Content Sharing</span>
        </div>

        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-6xl mb-6 leading-tight uppercase">
          Where <span className="text-blue-600 dark:text-blue-500">Ideas</span> Connect with <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400">Brilliant Minds</span>
        </h1>
        <p className="mt-4 text-[15px] font-medium leading-7 text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 tracking-wide">
          Explore the latest stories, technical insights, and creative journeys from top authors across the globe. Join our community of dreamers and doers.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to={isAuthenticated ? "/dashboard" : "/login"}
            className="group relative inline-flex items-center justify-center px-10 py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-[11px] uppercase tracking-[3px] shadow-2xl shadow-blue-500/30 transition-all active:scale-[0.98] overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-2">
              {isAuthenticated ? "Go to Dashboard" : "Get Started Now"}
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          </Link>
          
          <Link
            to="/help"
            className="inline-flex items-center justify-center px-10 py-5 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-2xl font-black text-[11px] uppercase tracking-[3px] transition-all hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent hover:border-slate-100 dark:hover:border-slate-700 gap-2"
          >
            <Play className="h-4 w-4 fill-current" />
            Learn More
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Hero;
