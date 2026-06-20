const mongoose = require("mongoose")

const connectDB = async ()=>{
  try{
    await mongoose.connect(process.env.MONGO_URI)
    console.log("db connected successfully")
  }catch(err){
    console.log("db connection failed", err)
    process.exit(1)
  }
}

module.exports = connectDB