import fs from "fs";
import imagekit from "../config/image.kit.js";
import blog from "../model/blog.db.js";
import comment_coll from "../model/comment.db.js";
import user_coll from "../model/user.db.js";
import rating_coll from "../model/rating.db.js";
import activityLog_coll from "../model/activityLog.db.js";
import { trackMetric } from "../utils/trackMetric.js";
// ADD BLOG
const addblog = async (req, res) => {
  try {
    const parsed = JSON.parse(req.body.blog);
    const {
      title,
      subtitle,
      // Keep backward compatibility with your existing frontend:
      description,
      // Phase 1 spec alias:
      content,
      category,
      is_published,
    } = parsed;

    const finalDescription = description ?? content;

    const image_file = req.file;

    if (
      !title ||
      !subtitle ||
      !finalDescription ||
      !category ||
      !image_file ||
      is_published === undefined
    ) {
      return res.json({
        success: false,
        message: "please fill all input fields",
      });
    }

    const filebuffer = fs.readFileSync(image_file.path);

    const response = await imagekit.upload({
      file: filebuffer,
      fileName: image_file.originalname,
      folder: "/blogs",
    });

    const optimized_URL = imagekit.url({
      path: response.filePath,
      transformation: [
        { quality: "auto" },
        { format: "webp" },
        { width: "1280" },
      ],
    });

    const created = await blog.create({
      title,
      subtitle,
      description: finalDescription,
      category,
      image: optimized_URL,
      is_published,
      author: req.user.id,
    });

    // Activity: published blog
    await activityLog_coll.create({
      user_id: req.user.id,
      action: "published_blog",
      details: {
        blog_id: created._id,
        title: created.title,
        category: created.category,
      },
    });

    res.json({
      success: true,
      message: "blog added successfully",
    });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// GET ALL BLOGS
export const get_blog_list = async (req, res) => {
  try {
    const blogs = await blog.find({ is_published: true }).populate("author", "username profileImage").sort({ createdAt: -1 });

    res.json({ success: true, blogs });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// GET BLOG BY ID
export const get_blog_by_id = async (req, res) => {
  try {
    const { blogid } = req.params;

    const blogData = await blog.findById(blogid).populate("author", "username profileImage");

    if (!blogData) {
      return res.json({
        success: false,
        message: "blog not found",
      });
    }

    trackMetric("views");

    res.json({ success: true, blog: blogData });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// GET TRENDING BLOGS
export const get_trending_blogs = async (req, res) => {
  try {
    // Trending = most stars (top 5)
    const blogs = await blog.find({ is_published: true })
      .populate("author", "username profileImage")
      .sort({ "stars.length": -1 }) 
      .limit(5);
    
    // Note: mongoose doesn't sort by array length easily in .sort() unless we use aggregation,
    // but for simple logic we can fetch and sort in JS if the numbers are small, or just sort by createdAt for now if stars are empty.
    // Better way: const blogs = await blog.aggregate([...])
    
    const trending = await blog.aggregate([
      { $match: { is_published: true } },
      { $addFields: { starsCount: { $size: { $ifNull: ["$stars", []] } } } },
      { $sort: { starsCount: -1, createdAt: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "users",
          localField: "author",
          foreignField: "_id",
          as: "author"
        }
      },
      { $unwind: "$author" },
      { $project: { "author.password": 0 } }
    ]);

    res.json({ success: true, blogs: trending });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// DELETE BLOG
export const delete_blog_by_id = async (req, res) => {
  try {
    const { blogid } = req.params;
    const target = await blog.findById(blogid);
    if (!target) {
      return res.json({
        success: false,
        message: "blog not found",
      });
    }

    // Admin can delete any blog. Authors can delete only their own blog.
    const isAdmin = req.user?.role === "admin";
    const isOwner = target.author?.toString() === req.user?.id;
    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this blog",
      });
    }

    const deleted = await blog.findByIdAndDelete(blogid);
    // Delete linked comments too
    await comment_coll.deleteMany({ blog_id: blogid });

    if (!deleted) {
      return res.json({
        success: false,
        message: "blog not found",
      });
    }

    res.json({ success: true, message: "blog deleted successfully" });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// TOGGLE PUBLISH STATUS
export const toggle_published = async (req, res) => {
  try {
    const { blogid } = req.params;

    const blog_data = await blog.findById(blogid);

    if (!blog_data) {
      return res.json({
        success: false,
        message: "blog not found",
      });
    }

    // Admin can toggle any blog. Authors can toggle only their own blog.
    const isAdmin = req.user?.role === "admin";
    const isOwner = blog_data.author?.toString() === req.user?.id;
    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this blog",
      });
    }

    blog_data.is_published = !blog_data.is_published;

    await blog_data.save();

    res.json({
      success: true,
      message: "blog published status changed successfully",
    });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};
//coment function
export const addcomment = async (req, res) => {
  try {
    const { blog_id, content } = req.body;
    const userId = req.user.id;

    const newComment = await comment_coll.create({ blog_id, user: userId, content });
    
    // Notification logic: Increment author's notification count
    const targetBlog = await blog.findById(blog_id);
    if (targetBlog && targetBlog.author) {
       await user_coll.findByIdAndUpdate(targetBlog.author, { $inc: { "notifications.newComments": 1 } });
    }

    trackMetric("interactions");

    res.json({ success: true, message: "Comment added for review successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//get all coments in order function
export const getallcomments = async (req, res) => {
  try {
    const { blogid } = req.params;

    const comments = await comment_coll
      .find({ blog_id: blogid, is_approved: true })
      .populate("user", "username profileImage")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      comments
    });

  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// RATE BLOG (1-5)
export const rate_blog = async (req, res) => {
  try {
    const { blogid } = req.params;
    const { score } = req.body;
    const userId = req.user.id;

    const numericScore = Number(score);
    if (!numericScore || numericScore < 1 || numericScore > 5) {
      return res
        .status(400)
        .json({ success: false, message: "Score must be between 1 and 5" });
    }

    const targetBlog = await blog.findById(blogid);
    if (!targetBlog) {
      return res.status(404).json({ success: false, message: "blog not found" });
    }

    // Upsert rating
    await rating_coll.findOneAndUpdate(
      { user_id: userId, blog_id: blogid },
      { $set: { score: numericScore } },
      { upsert: true, new: true }
    );

    // Recalculate rating summary
    const stats = await rating_coll.aggregate([
      { $match: { blog_id: targetBlog._id } },
      {
        $group: {
          _id: "$blog_id",
          avgScore: { $avg: "$score" },
          count: { $sum: 1 },
        },
      },
    ]);

    const summary = stats[0] || { avgScore: 0, count: 0 };
    targetBlog.rating_avg = Number((summary.avgScore || 0).toFixed(2));
    targetBlog.rating_count = summary.count || 0;
    await targetBlog.save();

    // Activity: rated blog
    await activityLog_coll.create({
      user_id: userId,
      action: "rated_blog",
      details: {
        blog_id: targetBlog._id,
        title: targetBlog.title,
        score: numericScore,
      },
    });

    trackMetric("interactions");

    res.json({
      success: true,
      message: "Rating saved",
      rating_avg: targetBlog.rating_avg,
      rating_count: targetBlog.rating_count,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
export default addblog;