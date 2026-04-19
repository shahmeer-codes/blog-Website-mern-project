import express from "express";
import { 
  register, 
  login, 
  getProfile, 
  updateProfile, 
  toggleFollow, 
  toggleStar, 
  getFollowingFeed,
  getNotificationsCount,
  resetNotifications
} from "../controller/user.controller.js";
import auth_check from "../middleware/auth.js";
import multer_uploads from "../middleware/multer_image_upload.js";

const user_router = express.Router();

// Public routes
user_router.post("/register", register);
user_router.post("/login", login);

// Private routes
user_router.get("/profile", auth_check, getProfile);
user_router.put("/update", auth_check, multer_uploads.single("profileImage"), updateProfile);
user_router.post("/follow/:targetUserId", auth_check, toggleFollow);
user_router.post("/star/:blogId", auth_check, toggleStar);
user_router.get("/feed", auth_check, getFollowingFeed);
user_router.get("/notifications", auth_check, getNotificationsCount);
user_router.post("/notifications/reset", auth_check, resetNotifications);

export default user_router;
