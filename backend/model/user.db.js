import mongoose from "mongoose";

const user_schema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    profileImage: {
      type: String,
      default: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png",
    },
    profileImageId: {
      type: String,
      default: "",
    },
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    starredBlogs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Blog",
      },
    ],
    role: {
      type: String,
      // Backward compatible: older docs may still have role="user".
      // New registrations will default to "author".
      enum: ["user", "reader", "author", "admin"],
      default: "author",
    },
    // Author publishing permission (admin can toggle this).
    is_publishing_allowed: {
      type: Boolean,
      default: true,
    },
    notifications: {
      newComments: { type: Number, default: 0 },
      newStars: { type: Number, default: 0 },
      newFollowers: { type: Number, default: 0 },
    }
  },
  { timestamps: true }
);

// Output aliases for your Phase 1 spec.
user_schema.virtual("profile_picture").get(function () {
  return this.profileImage;
});

user_schema.virtual("name").get(function () {
  return this.username;
});

const user_coll = mongoose.model("User", user_schema);

export default user_coll;
