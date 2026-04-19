import user_coll from "../model/user.db.js";
import blog_coll from "../model/blog.db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import follow_coll from "../model/follow.db.js";
import activityLog_coll from "../model/activityLog.db.js";
import fs from "fs";
import imagekit from "../config/image.kit.js";
import { trackMetric } from "../utils/trackMetric.js";

// User Registration
export const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    const existingUser = await user_coll.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new user_coll({
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();
    res.status(201).json({ success: true, message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// User/Admin Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if it's Admin login based on env variables
    if (
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      let adminUser = await user_coll.findOne({ email: process.env.ADMIN_EMAIL });
      if (!adminUser) {
        const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
        adminUser = await user_coll.create({
          username: "admin",
          email: process.env.ADMIN_EMAIL,
          password: hashedPassword,
          role: "admin",
        });
      }

      const token = jwt.sign(
        { id: adminUser._id, email: adminUser.email, role: "admin" },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "7d" }
      );
      
      return res.json({ 
        success: true, 
        token, 
        user: { 
          id: adminUser._id, 
          username: adminUser.username, 
          email: adminUser.email, 
          profileImage: adminUser.profileImage, 
          role: adminUser.role 
        } 
      });
    }

    // Regular User Login
    const user = await user_coll.findOne({ email });
    
    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "7d" }
    );

    res.json({ success: true, token, user: { id: user._id, username: user.username, email: user.email, profileImage: user.profileImage, role: user.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get User Profile
export const getProfile = async (req, res) => {
  try {
    const user = await user_coll.findById(req.user.id).select("-password").populate("following", "username profileImage").populate("followers", "username profileImage");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // Fetch user's blogs
    const myBlogs = await blog_coll.find({ author: user._id }).sort({ createdAt: -1 });
    // Fetch starred blogs
    const starredBlogs = await blog_coll.find({ _id: { $in: user.starredBlogs } }).populate("author", "username profileImage");

    res.json({ success: true, user, myBlogs, starredBlogs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update Profile
export const updateProfile = async (req, res) => {
  try {
    const { username, email, password, deleteProfileImage } = req.body;
    let { profileImage } = req.body;
    let profileImageId = "";

    const user = await user_coll.findById(req.user.id);
    
    // If replacing or deleting, wipe the old one from imagekit if it exists
    if ((req.file || deleteProfileImage === 'true') && user.profileImageId) {
      try {
        await imagekit.deleteFile(user.profileImageId);
      } catch (err) {
        console.error("Failed deleting old imagekit file:", err.message);
      }
    }

    if (deleteProfileImage === 'true') {
      profileImage = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png";
      profileImageId = "";
    } else if (req.file) {
      const filebuffer = fs.readFileSync(req.file.path);
      const response = await imagekit.upload({
        file: filebuffer,
        fileName: req.file.originalname,
        folder: "/users",
      });

      profileImage = imagekit.url({
        path: response.filePath,
        transformation: [
          { quality: "auto" },
          { format: "webp" },
          { width: "500" },
        ],
      });
      profileImageId = response.fileId;
    }

    const updates = {};
    if (username) updates.username = username;
    if (email) updates.email = email;
    if (profileImage) updates.profileImage = profileImage;
    if (profileImageId !== undefined && (req.file || deleteProfileImage === 'true')) {
        updates.profileImageId = profileImageId;
    }
    if (password) updates.password = await bcrypt.hash(password, 10);

    const updatedUser = await user_coll.findByIdAndUpdate(req.user.id, updates, { new: true }).select("-password");
    res.json({ success: true, user: updatedUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Follow/Unfollow User
export const toggleFollow = async (req, res) => {
  try {
    const { targetUserId } = req.params;
    const currentUserId = req.user.id;

    if (targetUserId === currentUserId) return res.status(400).json({ message: "Cannot follow yourself" });

    const currentUser = await user_coll.findById(currentUserId);
    const targetUser = await user_coll.findById(targetUserId);

    if (currentUser.following.includes(targetUserId)) {
      // Unfollow
      currentUser.following.pull(targetUserId);
      targetUser.followers.pull(currentUserId);
      await currentUser.save();
      await targetUser.save();

      // Mirror in Follow model
      await follow_coll.deleteOne({
        follower_id: currentUserId,
        following_id: targetUserId,
      });

      return res.json({
        success: true,
        message: "Unfollowed successfully",
        isFollowing: false,
      });
    } else {
      // Follow
      currentUser.following.push(targetUserId);
      targetUser.followers.push(currentUserId);
      targetUser.notifications.newFollowers += 1; // Increment notification
      await currentUser.save();
      await targetUser.save();

      // Mirror in Follow model (ignore dup error)
      try {
        await follow_coll.create({
          follower_id: currentUserId,
          following_id: targetUserId,
        });
      } catch (_) {}

      // Activity log
      await activityLog_coll.create({
        user_id: currentUserId,
        action: "followed_author",
        details: {
          target_user_id: targetUserId,
        },
      });

      trackMetric("interactions");

      return res.json({
        success: true,
        message: "Followed successfully",
        isFollowing: true,
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Star/Unstar Blog
export const toggleStar = async (req, res) => {
  try {
    const { blogId } = req.params;
    const userId = req.user.id;

    const blog = await blog_coll.findById(blogId);
    const user = await user_coll.findById(userId);

    if (blog.stars.includes(userId)) {
      blog.stars.pull(userId);
      user.starredBlogs.pull(blogId);
      await blog.save();
      await user.save();
      return res.json({ success: true, message: "Unstarred", isStarred: false });
    } else {
      blog.stars.push(userId);
      user.starredBlogs.push(blogId);
      
      // Notify blog author
      const blogAuthor = await user_coll.findById(blog.author);
      if (blogAuthor && blog.author.toString() !== userId.toString()) {
        blogAuthor.notifications.newStars += 1;
        await blogAuthor.save();
      }

      await blog.save();
      await user.save();
      
      trackMetric("interactions");
      
      return res.json({ success: true, message: "Starred", isStarred: true });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get Following Feed
export const getFollowingFeed = async (req, res) => {
  try {
    const user = await user_coll.findById(req.user.id);
    const blogs = await blog_coll.find({ author: { $in: user.following }, is_published: true }).populate("author", "username profileImage").sort({ createdAt: -1 });
    res.json({ success: true, blogs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get Notifications
export const getNotificationsCount = async (req, res) => {
  try {
    const user = await user_coll.findById(req.user.id);
    const total = (user.notifications.newComments || 0) + 
                  (user.notifications.newStars || 0) + 
                  (user.notifications.newFollowers || 0);
    res.json({ success: true, count: total, details: user.notifications });
  } catch (err) {
    res.json({ success: false, count: 0 });
  }
};

// Reset Notification Count
export const resetNotifications = async (req, res) => {
  try {
    await user_coll.findByIdAndUpdate(req.user.id, { 
      $set: { 
        "notifications.newComments": 0,
        "notifications.newStars": 0,
        "notifications.newFollowers": 0
      } 
    });
    res.json({ success: true });
  } catch (err) {
    res.json({ success: false });
  }
};
