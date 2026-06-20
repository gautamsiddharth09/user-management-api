const express = require("express")
const { registerUser, loginUser, getUser, updateUser, deleteUser, getAllUsers, forgotPassword, resetPassword } = require("../controllers/userController")

const protect = require("../middlewares/authMiddleware")

const router = express.Router()

router.post("/register", registerUser)
router.post("/login", loginUser)

router.get("/users", getAllUsers)   //pagination
router.get("/user/:id",protect, getUser)    //by id
router.put("/user/:id", protect, updateUser);
router.delete("/user/:id",protect, deleteUser)

router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

module.exports = router