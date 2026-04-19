import mongoose from "mongoose";

const comment_schema = new mongoose.Schema(
  {
    blog_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Blog",
        required:true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content:{
        type:String,
        required:true
    },
    is_approved:{
        type:Boolean,
        default:false
    },
  },
  { timestamps: true }
);

const comment_coll = mongoose.model("comments", comment_schema);

export default comment_coll;