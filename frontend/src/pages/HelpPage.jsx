import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import {
  BookOpen, Mail, MessageSquare, Send, CheckCircle, Phone, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

const HelpPage = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ message: 'Please login to access Help.' }} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setSubmitting(true);

    // Simulated submission (replace with real API call if needed)
    await new Promise(resolve => setTimeout(resolve, 1500));
    setSubmitted(true);
    setSubmitting(false);
    toast.success('Message sent! We\'ll get back to you soon.');
    setForm({ name: '', email: '', message: '' });
  };

  const faqs = [
    { q: 'How do I publish a blog?', a: 'Go to My Blogs → New Blog. Fill in your content and check the "Publish Immediately" option.' },
    { q: 'Can I edit a published blog?', a: 'Yes. Navigate to My Blogs and find the blog. Edit and save your changes anytime.' },
    { q: 'How do ratings work?', a: 'Readers can rate blogs from 1 to 5 stars. The average rating is displayed on each blog.' },
    { q: 'How do I follow an author?', a: 'Open any blog post and click the "Follow" button next to the author\'s name.' },
  ];

  return (
    <DashboardLayout>
      <div className="mb-10">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">Help &amp; Support</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Learn about the platform and reach out to us anytime.</p>
      </div>

      {/* About Us */}
      <section id="about" className="mb-8">
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-blue-600/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-sm">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[3px] text-blue-200">About the Platform</span>
            </div>
            <h2 className="text-3xl font-black mb-4 leading-tight">Built for Writers,<br />Loved by Readers.</h2>
            <p className="text-blue-100 text-sm font-medium leading-relaxed max-w-2xl mb-6">
              Our blog platform is a premium, community-driven space where writers share ideas, stories, and insights.
              With powerful tools for creating rich content, real-time search, social following, ratings, and an advanced
              admin workspace — we give every author what they need to build their voice online.
            </p>
            <div className="flex flex-wrap gap-4">
              {[
                { label: 'Authors', value: '500+' },
                { label: 'Published Blogs', value: '2K+' },
                { label: 'Daily Readers', value: '10K+' },
              ].map((stat) => (
                <div key={stat.label} className="bg-white/10 backdrop-blur-sm rounded-2xl px-5 py-3">
                  <p className="text-xl font-black">{stat.value}</p>
                  <p className="text-[10px] text-blue-200 font-bold uppercase tracking-widest">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="mb-8">
        <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mb-5">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:border-blue-500/30 transition-colors">
              <p className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-2">{faq.q}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Us */}
      <section id="contact">
        <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mb-5">Contact Us</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Info Cards */}
          <div className="space-y-4">
            {[
              { icon: Mail, label: 'Email us', value: 'support@blogverse.com', color: 'blue' },
              { icon: MessageSquare, label: 'Live Chat', value: 'Available Mon–Fri', color: 'emerald' },
              { icon: Phone, label: 'Phone', value: '+1 800 BLOG 123', color: 'purple' },
            ].map((item) => (
              <div key={item.label} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex items-center gap-4">
                <div className={`p-3 bg-${item.color}-500/10 rounded-xl`}>
                  <item.icon className={`h-5 w-5 text-${item.color}-600`} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{item.label}</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
            {submitted ? (
              <div className="flex flex-col items-center justify-center h-full py-10 text-center">
                <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="h-8 w-8 text-emerald-500" />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Message Sent!</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">We'll get back to you within 24 hours.</p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-colors"
                >
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h3 className="text-base font-black text-slate-800 dark:text-white uppercase tracking-tight mb-6">Send Us a Message</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[2px]">Your Name</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder="John Doe"
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl py-3 px-4 focus:outline-none focus:border-blue-500/50 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[2px]">Email Address</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      placeholder="john@example.com"
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl py-3 px-4 focus:outline-none focus:border-blue-500/50 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-[2px]">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    placeholder="Describe your issue or question..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl py-3 px-4 focus:outline-none focus:border-blue-500/50 text-sm font-semibold text-slate-800 dark:text-slate-200 resize-none transition-all"
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] disabled:opacity-50"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-4 w-4" /> Send Message</>}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
};

export default HelpPage;
