import mongoose from "mongoose";

const blog_schema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    subtitle: {
      type: String,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Cached rating summary (kept in sync when you implement Rating model logic).
    rating_avg: {
      type: Number,
      default: 0,
    },
    rating_count: {
      type: Number,
      default: 0,
    },
    stars: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    is_published: {
      type: Boolean,
      required: true,
    },
  },
  { timestamps: true }
);

// Output aliases for your Phase 1 spec (without breaking existing code).
blog_schema.virtual("content").get(function () {
  return this.description;
});

blog_schema.virtual("featured_image").get(function () {
  return this.image;
});

blog_schema.virtual("author_id").get(function () {
  return this.author;
});

const blog_coll = mongoose.model("Blog", blog_schema);

export default blog_coll;