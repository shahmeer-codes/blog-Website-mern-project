import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchBlogs, fetchTrendingBlogs } from '../redux/slices/blogSlice';
import MainLayout from '../layouts/MainLayout';
import Hero from '../components/landing/Hero';
import TrendingBlogs from '../components/landing/TrendingBlogs';
import AllBlogs from '../components/landing/AllBlogs';

const LandingPage = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchBlogs());
    dispatch(fetchTrendingBlogs());
  }, [dispatch]);

  return (
    <MainLayout>
      <Hero />
      <TrendingBlogs />
      <AllBlogs />
    </MainLayout>
  );
};

export default LandingPage;
