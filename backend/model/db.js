import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config()
const connectdb = async () => {
    try {
      await mongoose.connect(`${process.env.mongo_URL}`)
      console.log("connected to db");
      
    } catch (error) {
        console.log(error);
    }
};

export default connectdb