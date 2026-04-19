import mongoose from "mongoose";

const rating_schema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    blog_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Blog",
      required: true,
    },
    // Integer score from 1-5
    score: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
  },
  { timestamps: true }
);

// Ensure one rating per user per blog.
rating_schema.index({ user_id: 1, blog_id: 1 }, { unique: true });

const rating_coll = mongoose.model("Rating", rating_schema);

export default rating_coll;

