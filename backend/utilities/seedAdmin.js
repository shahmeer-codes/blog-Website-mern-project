import bcrypt from "bcrypt";
import user_coll from "../model/user.db.js";

// Seeds an admin account (if missing) using values from backend .env.
const seedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) return;

  const existing = await user_coll.findOne({ email: adminEmail });
  if (existing) return;

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  await user_coll.create({
    username: "admin",
    email: adminEmail,
    password: hashedPassword,
    role: "admin",
    is_publishing_allowed: true,
  });
};

export default seedAdmin;

