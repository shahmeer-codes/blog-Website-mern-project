import analytics_coll from "../model/analytics.db.js";

export const trackMetric = async (type) => {
  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const updateData = {};
    updateData[type] = 1;
    await analytics_coll.findOneAndUpdate(
       { dateString: today },
       { $inc: updateData },
       { upsert: true }
    );
  } catch (err) {
    console.error("Metric tracking failed:", err.message);
  }
};
