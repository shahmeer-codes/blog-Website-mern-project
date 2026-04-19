import express from "express";
import addblog, {
  addcomment,
  delete_blog_by_id,
  get_blog_by_id,
  getallcomments,
  toggle_published,
  get_trending_blogs,
  rate_blog,
  get_blog_list,
} from "../controller/blog.controller.js";
import multer_uploads from "../middleware/multer_image_upload.js";
import auth_check from "../middleware/auth.js";
import { requireAuthor, requirePublishingAllowed } from "../middleware/role.js";
const blog_router = express.Router();

// Only logged-in authors with publishing permission can create new blogs.
blog_router.post(
  "/add",
  multer_uploads.single("image"),
  auth_check,
  requireAuthor,
  requirePublishingAllowed,
  addblog
);
blog_router.get("/allblogs", get_blog_list);
blog_router.get("/trending", get_trending_blogs);
blog_router.get("/:blogid", get_blog_by_id);
blog_router.post("/delete/:blogid", auth_check, requireAuthor, delete_blog_by_id);
blog_router.post("/toggle_publish/:blogid", auth_check, requireAuthor, toggle_published);

// Rating (1-5) endpoint
blog_router.post("/rate/:blogid", auth_check, rate_blog);

// Comments routes
blog_router.post("/addcomment", auth_check, addcomment);
blog_router.get("/get_allcomment/:blogid", getallcomments);
export default blog_router;
