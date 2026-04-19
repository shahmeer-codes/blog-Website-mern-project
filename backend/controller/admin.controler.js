import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import fs from "fs";
import blog_coll from "../model/blog.db.js";
import comment_coll from "../model/comment.db.js";
import user_coll from "../model/user.db.js";
import analytics_coll from "../model/analytics.db.js";
import imagekit from "../config/image.kit.js";
dotenv.config();
export const admin_login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (
      email == `${process.env.ADMIN_EMAIL}` &&
      password == `${process.env.ADMIN_PASSWORD}`
    ) {
      // Ensure admin JWT matches the shape expected by /api/blog auth middleware (needs `req.user.id`).
      let adminUser = await user_coll.findOne({ email: process.env.ADMIN_EMAIL });
      if (!adminUser) {
        const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
        adminUser = await user_coll.create({
          username: process.env.ADMIN_USERNAME || "admin",
          email: process.env.ADMIN_EMAIL,
          password: hashedPassword,
          role: "admin",
        });
      }

      const token = jwt.sign(
        { id: adminUser._id, email: adminUser.email, role: "admin" },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "1d" }
      );
      return res.json({ success: true, token });
    }

    return res.status(400).json({ success: false, message: "invalid credintials" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Middleware to protect /api/admin/* routes using admin JWT
export const admin_auth = (req, res, next) => {
  try {
    const bearerHeader = req.headers["authorization"];
    if (!bearerHeader) {
      return res.status(401).json({ success: false, message: "Token missing" });
    }

    const token = bearerHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ success: false, message: "Invalid token format" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    if (decoded?.role !== "admin") {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};
//get all blogs for admin
export const getall_admin_blogs = async (req, res) => {
  try {
    const blogs = await blog_coll.find({}).populate("author", "username profileImage email").sort({ createdAt: -1 });
    res.json({ success: true, blogs });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// CREATE BLOG (Admin)
export const create_admin_blog = async (req, res) => {
  try {
    const parsed = JSON.parse(req.body.blog);
    const { title, subtitle, description, category, is_published } = parsed;
    const image_file = req.file;

    if (!title || !subtitle || !description || !category || !image_file || is_published === undefined) {
      return res.json({ success: false, message: "Please fill all fields and upload a cover image" });
    }

    const filebuffer = fs.readFileSync(image_file.path);
    const response = await imagekit.upload({
      file: filebuffer,
      fileName: image_file.originalname,
      folder: "/blogs",
    });
    const optimized_URL = imagekit.url({
      path: response.filePath,
      transformation: [{ quality: "auto" }, { format: "webp" }, { width: "1280" }],
    });

    // Use the admin's own user record as author
    let authorId = req.admin.id;

    const created = await blog_coll.create({
      title, subtitle, description, category,
      image: optimized_URL,
      is_published,
      author: authorId,
    });

    res.json({ success: true, message: "Blog created successfully", blog: created });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// DELETE BLOG (Admin - uses :id param and req.admin)
export const admin_delete_blog = async (req, res) => {
  try {
    const { id } = req.params;
    const target = await blog_coll.findById(id);
    if (!target) return res.json({ success: false, message: "Blog not found" });
    await blog_coll.findByIdAndDelete(id);
    await comment_coll.deleteMany({ blog_id: id });
    res.json({ success: true, message: "Blog deleted successfully" });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// TOGGLE PUBLISH (Admin - uses :blogid param and req.admin)
export const admin_toggle_published = async (req, res) => {
  try {
    const { blogid } = req.params;
    const blog_data = await blog_coll.findById(blogid);
    if (!blog_data) return res.json({ success: false, message: "Blog not found" });
    blog_data.is_published = !blog_data.is_published;
    await blog_data.save();
    res.json({ success: true, message: "Blog publish status toggled", is_published: blog_data.is_published });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};
//get all comments fr admin
export const getall_admin_comments = async (req, res) => {
  try {
    const comments = await comment_coll.find({}).populate("blog_id").sort({ createdAt: -1 });
    res.json({ success: true, comments });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};
//get all admin dashboard data
export const admin_dashboard_data = async (req, res) => {
  try {
    const recentblogs = await blog_coll.find({}).populate("author", "username profileImage").sort({ createdAt: -1 }).limit(5)
    const total_blogs = await blog_coll.countDocuments()
    const total_comments = await comment_coll.countDocuments()
    const not_publish_blogs = await blog_coll.countDocuments({is_published:false})
    
    const total_users = await user_coll.countDocuments();
    const categories = await blog_coll.distinct('category');
    const total_categories = categories.length;

    const trending = await blog_coll.aggregate([
      { $match: { is_published: true } },
      { $addFields: { starsCount: { $size: { $ifNull: ["$stars", []] } } } },
      { $sort: { starsCount: -1, createdAt: -1 } },
      { $limit: 5 }
    ]);

    const highest_rated = await blog_coll.find({ is_published: true }).populate("author", "username profileImage").sort({ rating_avg: -1 }).limit(5);

    // Fetch last 7 days of analytics
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = d.toISOString().split('T')[0];
      const match = await analytics_coll.findOne({ dateString: ds });
      
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      
      chartData.push({
        name: days[d.getDay()],
        views: match?.views || 0,
        interactions: match?.interactions || 0
      });
    }

    const dashboard = { 
        recentblogs, 
        total_blogs, 
        total_comments, 
        not_publish_blogs,
        total_users,
        total_categories,
        trending,
        highest_rated,
        chartData
    };

    res.json({ success: true, dashboard });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};
//delete comments
//delete comments
export const delete_comment = async (req, res) => {
  try {
    const { comment_id } = req.params;
    await comment_coll.findByIdAndDelete(comment_id);
    res.json({ success: true, message: "comment deleted successfully" });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};
//approved comments
export const approved_comment = async (req, res) => {
  try {
    const { comment_id } = req.params;
    await comment_coll.findByIdAndUpdate(comment_id,{is_approved:true});
    res.json({ success: true, message: "comment approved successfully" });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// USER MANAGEMENT
export const get_all_users = async (req, res) => {
    try {
        const users = await user_coll.aggregate([
            {
                $lookup: {
                    from: "blogs",
                    localField: "_id",
                    foreignField: "author",
                    as: "blogs"
                }
            },
            {
                $addFields: {
                    totalBlogs: { $size: "$blogs" }
                }
            },
            {
                $project: {
                    blogs: 0,
                    password: 0
                }
            },
            {
                $sort: { createdAt: -1 }
            }
        ]);
        res.json({ success: true, users });
    } catch (err) {
        res.json({ success: false, message: err.message });
    }
}

export const delete_user = async (req, res) => {
    try {
        const { id } = req.params;
        if (req.admin.id === id) {
            return res.json({ success: false, message: "Cannot delete yourself" });
        }
        await user_coll.findByIdAndDelete(id);
        await blog_coll.deleteMany({ author: id });
        await comment_coll.deleteMany({ user: id });
        res.json({ success: true, message: "User and all their data completely erased" });
    } catch (err) {
        res.json({ success: false, message: err.message });
    }
}

const update_user_role = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        if (req.admin.id === id) {
             return res.json({ success: false, message: "Cannot change your own role" });
        }
        if (!["user", "author", "reader", "admin"].includes(role)) {
             return res.json({ success: false, message: "Invalid role" });
        }
        const updated = await user_coll.findByIdAndUpdate(id, { role }, { new: true }).select("-password");
        res.json({ success: true, user: updated, message: "Role updated" });
    } catch(err) {
        res.json({ success: false, message: err.message });
    }
}

export const update_admin_blog = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, subtitle, description, content, category } = req.body;
        
        const finalDescription = description ?? content;

        const updated = await blog_coll.findByIdAndUpdate(id, {
            title,
            subtitle,
            description: finalDescription,
            category
        }, { new: true });

        if (!updated) {
            return res.json({ success: false, message: "Blog not found" });
        }

        res.json({ success: true, blog: updated, message: "Blog updated successfully" });
    } catch (err) {
        res.json({ success: false, message: err.message });
    }
}

export const bulk_delete_blogs = async (req, res) => {
    try {
        const { ids } = req.body; // Array of IDs
        if (!ids || !Array.isArray(ids)) {
            return res.json({ success: false, message: "Invalid IDs provided" });
        }
        await blog_coll.deleteMany({ _id: { $in: ids } });
        await comment_coll.deleteMany({ blog_id: { $in: ids } });
        res.json({ success: true, message: "Selected blogs deleted successfully" });
    } catch (err) {
        res.json({ success: false, message: err.message });
    }
}

export {
    update_user_role
};
