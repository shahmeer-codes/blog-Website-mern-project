import mongoose from "mongoose";

const follow_schema = new mongoose.Schema(
  {
    follower_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    following_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Ensure one follow per follower->following pair.
follow_schema.index({ follower_id: 1, following_id: 1 }, { unique: true });

const follow_coll = mongoose.model("Follow", follow_schema);

export default follow_coll;

