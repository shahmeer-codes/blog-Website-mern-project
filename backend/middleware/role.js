import user_coll from "../model/user.db.js";

export const requireAdmin = (req, res, next) => {
  const role = req.user?.role;
  if (role === "admin") return next();
  return res.status(403).json({ success: false, message: "Admin access required" });
};

// Backward compatible: your older tokens may still use role="user".
export const requireAuthor = (req, res, next) => {
  const role = req.user?.role;
  const isAuthor = role === "author" || role === "user" || role === "admin";
  if (isAuthor) return next();
  return res.status(403).json({ success: false, message: "Author access required" });
};

// Blocks ONLY creating/publishing new blogs when admin suspended the author.
export const requirePublishingAllowed = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Token invalid" });
    }

    // Admin can always publish.
    if (req.user?.role === "admin") return next();

    const user = await user_coll.findById(userId).select("role is_publishing_allowed");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const allowed = user.is_publishing_allowed !== false; // undefined => allow (backward compat)
    if (!allowed) {
      return res
        .status(403)
        .json({ success: false, message: "Publishing is disabled for your account" });
    }

    return next();
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

