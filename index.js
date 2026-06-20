const express = require("express")
require("dotenv").config()

const cookieParser = require("cookie-parser");

const connectDB = require("./config/db")

const User = require("./models/User")
const userRoutes = require("./routs/userRoutes")



const app = express()

app.use(express.json())

app.use(cookieParser());

app.use("/api", userRoutes)

connectDB()

app.listen(process.env.PORT, ()=>{
  console.log(`server is running on port ${process.env.PORT}`)
})