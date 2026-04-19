import mongoose from "mongoose";

const analyticsSchema = new mongoose.Schema({
  dateString: {
    type: String, // Stored as "YYYY-MM-DD"
    required: true,
    unique: true
  },
  views: {
    type: Number,
    default: 0
  },
  interactions: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

const analytics_coll = mongoose.model("Analytics", analyticsSchema);

export default analytics_coll;
