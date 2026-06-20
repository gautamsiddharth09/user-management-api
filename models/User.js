const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
  name : {
    type : String,
    required: true,
    trim : true,
    minlenght : 3,
    maxlenght :50
  },

  email : {
    type : String,
    required : [true, "email is requred"],
    unique: [true, "email aleasy exist"],
    trim : true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid Email!"]
  },

  password : {
    type : String,
    required: true,
  },

  role : {
    type : String,
    enum: ["admin", "user"],
    default : "user"
  }
}, {timestamps: true})

module.exports = mongoose.model("User", userSchema)

//  match: [/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/, "Passowrd must be at least 8 characters with atleast 1 upper case, 1 lower case, 1 number and 1 special character!"],