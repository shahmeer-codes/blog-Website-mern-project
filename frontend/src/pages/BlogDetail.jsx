import React, { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBlogById, clearCurrentBlog, toggleStarBlog } from '../redux/slices/blogSlice';
import { toggleFollowUser, fetchProfile } from '../redux/slices/authSlice';
import MainLayout from '../layouts/MainLayout';
import { Calendar, User, ArrowLeft, Loader2, MessageSquare, Send, Star, UserPlus, Check } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const BlogDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentBlog, loading } = useSelector((state) => state.blog);
  const { user, profile } = useSelector((state) => state.auth);

  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentMessage, setCommentMessage] = useState('');

  // 1-5 rating widget state
  const [ratingSubmitting, setRatingSubmitting] = useState(false);
  const [ratingError, setRatingError] = useState('');
  const [myRating, setMyRating] = useState(null);
  const [effectiveRating, setEffectiveRating] = useState({ avg: 0, count: 0 });

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/blog';

  useEffect(() => {
    if (!currentBlog) return;
    setEffectiveRating({
      avg: Number(currentBlog.rating_avg || 0),
      count: Number(currentBlog.rating_count || 0),
    });
  }, [currentBlog]);

  const fetchComments = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/get_allcomment/${id}`);
      if (response.data.success) {
        setComments(response.data.comments);
      }
    } catch (err) {
      console.error(err);
    }
  }, [API_URL, id]);

  useEffect(() => {
    dispatch(fetchBlogById(id));
    fetchComments();
    if (user) {
      dispatch(fetchProfile());
    }

    return () => {
      dispatch(clearCurrentBlog());
    };
  }, [dispatch, id, user, fetchComments]);

  const handleStar = () => {
    if (!user) return toast.error("Please log in to star this blog");
    dispatch(toggleStarBlog(id)).then(() => dispatch(fetchProfile()));
  };

  const handleRate = async (score) => {
    if (!user) return toast.error('Please log in to rate this blog.');
    setRatingSubmitting(true);
    setRatingError('');
    try {
      const res = await axios.post(
        `${API_URL}/rate/${id}`,
        { score },
        { headers: { Authorization: `Bearer ${localStorage.getItem('blog_token')}` } }
      );
      if (res.data.success) {
        setMyRating(score);
        setEffectiveRating({
          avg: Number(res.data.rating_avg || 0),
          count: Number(res.data.rating_count || 0),
        });
      }
    } catch (err) {
      setRatingError(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setRatingSubmitting(false);
    }
  };

  const handleFollow = () => {
    if (!user) return toast.error("Please log in to follow");
    if (currentBlog?.author?._id) {
      dispatch(toggleFollowUser(currentBlog.author._id)).then(() => dispatch(fetchProfile()));
    }
  };

  if (loading || !currentBlog) {
    return (
      <MainLayout>
        <div className="min-h-[50vh] flex items-center justify-center">
          <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
        </div>
      </MainLayout>
    );
  }

  const isStarred = profile?.starredBlogs?.some(b => b._id === currentBlog._id || b === currentBlog._id);
  const isFollowing = profile?.following?.some(u => u._id === currentBlog.author?._id || u === currentBlog.author?._id);

  return (
    <MainLayout>
      <article className="max-w-4xl mx-auto px-6 py-12">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 text-sm font-bold uppercase tracking-wider mb-8 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <header className="mb-10 block">
          <div className="mb-6 flex gap-2">
            <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-black rounded-lg uppercase tracking-widest">
              {currentBlog.category}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white leading-tight mb-6">
            {currentBlog.title}
          </h1>
          <h2 className="text-xl md:text-2xl font-medium text-slate-500 dark:text-slate-400 leading-relaxed mb-8">
            {currentBlog.subtitle}
          </h2>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500 dark:text-slate-400 font-medium">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden border border-slate-300">
                  <img src={currentBlog.author?.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} className="w-full h-full object-cover" />
                </div>
                <div>
                  <span className="block font-bold text-slate-700 dark:text-slate-300">{currentBlog.author?.username || "Anonymous"}</span>
                  {user && user.id !== currentBlog.author?._id && (
                    <button onClick={handleFollow} className={`text-[10px] uppercase font-bold mt-0.5 flex items-center gap-1 ${isFollowing ? 'text-emerald-500' : 'text-blue-500'}`}>
                      {isFollowing ? <><Check className="h-3 w-3" /> Following</> : <><UserPlus className="h-3 w-3" /> Follow</>}
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{new Date(currentBlog.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>

            <div className="flex items-center gap-6">
              {/* Like / favorite */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleStar}
                  className={`flexItems-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-all ${isStarred
                    ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-500/20'
                    : 'bg-transparent text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900'
                    } `}
                >
                  <Star className={`h-4 w-4 ${isStarred ? 'fill-white' : ''}`} /> {isStarred ? 'Liked' : 'Like'}
                </button>
              </div>

              {/* Rating (1-5) */}
              <div className="flex flex-col items-start gap-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Rate
                </span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => {
                    const avgStars = Math.round(effectiveRating.avg || 0);
                    const active = myRating ? n <= myRating : n <= avgStars;
                    return (
                      <button
                        key={n}
                        type="button"
                        disabled={ratingSubmitting}
                        onClick={() => handleRate(n)}
                        className="p-0.5 rounded"
                        title={`Rate ${n} star${n > 1 ? 's' : ''}`}
                      >
                        <Star
                          className={`h-4 w-4 ${active
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-transparent text-slate-300 dark:text-slate-700'
                            }`}
                        />
                      </button>
                    );
                  })}
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {effectiveRating.count
                      ? `${effectiveRating.avg.toFixed(1)} / 5 (${effectiveRating.count})`
                      : 'No ratings'}
                  </span>
                </div>
                {ratingError && (
                  <span className="text-[10px] font-bold text-rose-500 dark:text-rose-400">
                    {ratingError}
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>

        <figure className="mb-12 rounded-3xl overflow-hidden aspect-video relative bg-slate-100 dark:bg-slate-800 border border-slate-100 dark:border-slate-800">
          <img
            src={currentBlog.image}
            alt={currentBlog.title}
            className="w-full h-full object-cover"
          />
        </figure>

        <div className="prose prose-lg prose-slate bg-white text-black rounded-3xl p-4 dark:prose-invert max-w-none prose-headings:font-black prose-a:text-blue-600 mb-16">
          <div dangerouslySetInnerHTML={{ __html: currentBlog.description }} />
        </div>

        {/* Comments Section */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-10">
          <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
            <MessageSquare className="h-6 w-6 text-blue-600" />
            Comments ({comments.length})
          </h3>

          {/* Comment Form */}
          {user ? (
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-6 sm:p-8 mb-10 border border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest mb-6">Leave a Reply</h4>
              {commentMessage && (
                <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider text-center">
                  {commentMessage}
                </div>
              )}
              <form onSubmit={async (e) => {
                e.preventDefault();
                setSubmittingComment(true);
                setCommentMessage('');
                try {
                  const res = await axios.post(`${API_URL}/addcomment`, {
                    blog_id: id,
                    content: newComment
                  }, { headers: { Authorization: `Bearer ${localStorage.getItem('blog_token')}` } });

                  if (res.data.success) {
                    setCommentMessage('Thank you! Your comment is awaiting moderation.');
                    setNewComment('');
                  }
                } catch (err) {
                  console.error(err);
                  setCommentMessage('Failed to submit comment.');
                } finally {
                  setSubmittingComment(false);
                }
              }} className="space-y-5">
                <div>
                  <textarea
                    required
                    rows="4"
                    placeholder="Share your thoughts..."
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 px-4 focus:outline-none focus:border-blue-500/50 text-sm font-medium resize-none"
                  ></textarea>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingComment}
                    className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] disabled:opacity-50"
                  >
                    {submittingComment ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-4 w-4" /> Post Comment</>}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="mb-10 p-6 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl text-center">
              <p className="text-slate-500 font-medium mb-4">You must be logged in to post a comment.</p>
              <Link to="/login" className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20 transition-all">Log In</Link>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-6">
            {comments.map((comment, index) => (
              <div key={index} className="flex gap-4">
                <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 shadow-sm">
                  <img src={comment.user?.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="font-bold text-slate-800 dark:text-slate-200">{comment.user?.username || 'Anonymous'}</h5>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-widest uppercase">{new Date(comment.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed font-medium">
                    {comment.content}
                  </p>
                </div>
              </div>
            ))}
            {comments.length === 0 && (
              <div className="text-center py-10 text-slate-500 font-medium">
                No comments yet. Be the first to share your thoughts!
              </div>
            )}
          </div>
        </div>
      </article>
    </MainLayout>
  );
};

export default BlogDetail;
