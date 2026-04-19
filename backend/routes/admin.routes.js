import express from "express"
import multer_uploads from "../middleware/multer_image_upload.js"
import { 
  admin_login, admin_auth, 
  getall_admin_blogs, getall_admin_comments, admin_dashboard_data, 
  delete_comment, approved_comment, 
  get_all_users, delete_user, update_user_role, 
  update_admin_blog, bulk_delete_blogs, 
  create_admin_blog, admin_delete_blog, admin_toggle_published
} from "../controller/admin.controler.js"

const admin_router = express.Router()

admin_router.post("/login", admin_login)
admin_router.get("/all_comments", admin_auth, getall_admin_comments)
admin_router.get("/dashboard", admin_auth, admin_dashboard_data)
admin_router.post("/delete_comment/:comment_id", admin_auth, delete_comment)
admin_router.post("/approved_comment/:comment_id", admin_auth, approved_comment)

// User Management Routes
admin_router.get("/users", admin_auth, get_all_users)
admin_router.delete("/users/:id", admin_auth, delete_user)
admin_router.put("/users/:id/role", admin_auth, update_user_role)

// Blog Management Routes
admin_router.get("/blogs", admin_auth, getall_admin_blogs)
admin_router.post("/blogs", admin_auth, multer_uploads.single("image"), create_admin_blog)
admin_router.delete("/blogs/:id", admin_auth, admin_delete_blog)
admin_router.put("/blogs/:id", admin_auth, update_admin_blog)
admin_router.post("/blogs/toggle/:blogid", admin_auth, admin_toggle_published)
admin_router.post("/blogs/bulk_delete", admin_auth, bulk_delete_blogs)

export default admin_router;