import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectdb from "./model/db.js";
import admin_router from "./routes/admin.routes.js";
import blog_router from "./routes/blog.routes.js";
import user_router from "./routes/user.routes.js";
import seedAdmin from "./utilities/seedAdmin.js";
const app = express();

//config dotenv
dotenv.config();
//middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json())
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

//mongobd connect
await connectdb();
await seedAdmin();
//routes
app.get("/",(req,res)=>{
    res.send("hellow")
})
app.use("/api/admin",admin_router)
app.use("/api/blog",blog_router)
app.use("/api/user",user_router)

const port =process.env.PORT || 3000
app.listen(port, (req, res) => {
  console.log("server is running on port 3000");
});
