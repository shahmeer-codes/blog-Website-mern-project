import mongoose from "mongoose";

const activityLog_schema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    // Store extra metadata like blog title/id, follower id, etc.
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

const activityLog_coll = mongoose.model("ActivityLog", activityLog_schema);

export default activityLog_coll;

