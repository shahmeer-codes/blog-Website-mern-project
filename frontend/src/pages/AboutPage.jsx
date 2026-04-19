import React from 'react';
import MainLayout from '../layouts/MainLayout';
import { BookOpen, Users, Award, ShieldCheck } from 'lucide-react';

const AboutPage = () => {
  return (
    <MainLayout>
      <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 uppercase tracking-tight">
            About <span className="text-blue-600">BlogVerse</span>
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
            We are a premium community-driven platform dedicated to the art of storytelling and knowledge sharing.
            Our mission is to empower authors with professional tools and provide readers with a world-class reading experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {[
            { icon: BookOpen, title: 'Quality Content', desc: 'Curated blogs from passionate authors across the globe.' },
            { icon: Users, title: 'Community', desc: 'Join a thriving ecosystem of writers and readers.' },
            { icon: Award, title: 'Premium UI', desc: 'Enjoy a state-of-the-art reading and writing interface.' },
            { icon: ShieldCheck, title: 'Secure', desc: 'Your data and content are protected with industry standards.' },
          ].map((item, i) => (
            <div key={i} className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:border-blue-500/50 transition-all">
              <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6">
                <item.icon className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-black text-slate-800 dark:text-white mb-3 uppercase tracking-tight">{item.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-slate-900 dark:bg-blue-600 rounded-[3rem] p-12 md:p-20 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-black mb-6 leading-tight">Empowering Everyone To Share Their Voice.</h2>
              <p className="text-slate-300 dark:text-blue-100 text-lg mb-8 leading-relaxed">
                Whether you are a professional journalist or a casual storyteller, AntiGravity provides the canvas for your imagination.
              </p>
              <div className="flex gap-4">
                <div className="px-6 py-3 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl">Our Vision</div>
                <div className="px-6 py-3 bg-white/10 backdrop-blur-sm text-white rounded-2xl font-black text-xs uppercase tracking-widest">Our Story</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Active Authors', value: '1.2k+' },
                { label: 'Monthly Views', value: '450k+' },
                { label: 'Total Blogs', value: '8.5k+' },
                { label: 'Rating Avg', value: '4.8/5' },
              ].map((stat, i) => (
                <div key={i} className="bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                  <p className="text-2xl font-black mb-1">{stat.value}</p>
                  <p className="text-[10px] text-slate-400 dark:text-blue-200 font-bold uppercase tracking-[2px]">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default AboutPage;
