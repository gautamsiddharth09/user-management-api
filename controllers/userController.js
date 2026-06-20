const User = require("../models/User");

const bcrypt = require("bcrypt");

const jwt = require("jsonwebtoken");

const joi = require("joi");

// register
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    console.log(name, email, password)

    const schema = joi.object({
      name: joi.string().min(3).max(50).required(),
      email: joi.string().email().required(),
      password: joi
        .string()
        .required(),
    });

    const { error } = schema.validate({ name, email, password });

    if (error) {
      return res
        .status(500)
        .json({ success: false, message: "please send correct field", error });
    }

    let user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({
        success: false,
        message: "user alreasdy exist, please send new email id",
      });
    }

    // const hashPassword = bcrypt.hash(password, process.env.BCRYPT_SALT);

    const hashPassword = await bcrypt.hash(
      password,
      parseInt(process.env.BCRYPT_SALTS),
    );

    user = new User({
      name,
      email,
      password: hashPassword,
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: "user created successfully",
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "internal server error" });
  }
};

// login
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "all fields are required" });
    }

    const schema = joi.object({
      email: joi.string().email().required(),
      password: joi.string().required(),
    });

    // .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/).required(),
    // Min 8 chars, 1 upper case letter 1 lower case letter, 1 number, 1 special character

    const { error } = schema.validate({ email, password });
  if (error) {
  return res.status(400).json({
    success: false,
    message: "Invalid input!",
    error: error.message,
  });
}

    const user = await User.findOne({ email });

    console.log(user)

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "user not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res
        .status(400)
        .json({ success: false, message: "invalid password" });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(200).json({ success: true, message: "logged successfuly" });
  } catch (error) {
    res.status(500).json({ success: false, message: "internal server error" });
  }
};

  
// get user by id
exports.getUser = async (req, res) => {

  try {
    const { id } = req.params;
 

    const user = await User.findById(id).select("-password");

    console.log(user)

   if (!user) {
  return res.status(404).json({ success: false, message: "user not found" });
}

    res.status(200).json({
      success: true,
      message: "user fetched successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "internal server error" });
  }
};

// update user
exports.updateUser = async (req, res) => {
  try {
    const id  = req.params.id;
    console.log("update", id)

    const user = await User.findById(id);
    console.log(user)

    if (!user) {
      res.status(400).json({ success: false, message: "user not found" });
    }

    const userUpdate = await User.findByIdAndUpdate(id, req.body, {
      new: true,
    });

   return res.status(200).json({
  success: true,
  message: "user updated successfully",
  user: userUpdate,
});
  } catch (error) {
    res.status(500).json({ success: false, message: "internal server error" });
  }
};


// forgot password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const resetToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    // Frontend URL
    const resetLink = `http://localhost:3000/reset-password/${resetToken}`;

    res.status(200).json({
      success: true,
      message: "Reset password link generated",
      resetLink,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// reset password
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      parseInt(process.env.BCRYPT_SALTS)
    );

    user.password = hashedPassword;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// delete user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
   if (!user) {
  return res.status(404).json({
    success: false,
    message: "user not found",
  });
}

    await User.findByIdAndDelete(id);

    res
      .status(200)
      .json({ success: true, message: "user deleted successfuly" });
  } catch (error) {
    res.status(500).json({ success: false, message: "internal server error" });
  }
};

// pagination --- get all users

exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limitValue = 5;
    const skipValue = (page - 1) * limitValue;

    const totalUsers = await User.countDocuments();
    const totalPages = Math.ceil(totalUsers / limitValue);
if (page > totalPages) {
  return res.status(404).json({
    success: false,
    message: "Page not found!",
  });
}

    const users = await User.find().limit(limitValue).skip(skipValue);

    res.status(200).json({
      success: true,
      message: "Users fetched successfully!",
      users,
      totalPages,
      currentPage: page,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error!",
      error: err.message,
    });
  }
};
