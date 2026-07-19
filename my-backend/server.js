// ========================================
// IMPORT PACKAGES, CREATE EXPRESS APP
// ========================================

const express = require("express");
const app = express();
const mongoose = require("mongoose");
require("dotenv").config();

const PORT = process.env.PORT;
const mongodbURL = process.env.MONGO_URI;


// ========================================
// MIDDLEWARE
// ========================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// ========================================
// CONNECT TO MONGODB
// ========================================

mongoose
    .connect(mongodbURL)
    .then(() => {
        console.log("MongoDB is connected successfully");
    })
    .catch((err) => {
        console.error("MongoDB connection error:", err.message);
    });


// ========================================
// CREATE USER SCHEMA
// ========================================

const userSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: true,
            trim: true,
        },

        lastName: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        gender: {
            type: String,
            required: true,
        },

        jobTitle: {
            type: String,
            trim: true,
        },

        ipAddress: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);


// ========================================
// CREATE USER MODEL
// ========================================

const User = mongoose.model("User", userSchema);


// ========================================
// HOME ROUTE
// ========================================

app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "API is running successfully",
    });
});


// ========================================
// GET ALL USERS + CREATE USER
// ========================================

app.route("/api/users")

    // GET ALL USERS
    .get(async (req, res) => {
        try {
            const users = await User.find({});

            return res.status(200).json({
                success: true,
                count: users.length,
                data: users,
            });

        } catch (err) {
            return res.status(500).json({
                success: false,
                message: err.message,
            });
        }
    })


    // CREATE NEW USER
    .post(async (req, res) => {
        try {
            const body = req.body;

            // Validate required fields
            if (
                !body.firstName ||
                !body.lastName ||
                !body.email ||
                !body.gender ||
                !body.ipAddress
            ) {
                return res.status(400).json({
                    success: false,
                    message: "All required fields are required",
                });
            }

            // Check if email already exists
            const existingUser = await User.findOne({
                email: body.email,
            });

            if (!existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists",
                });
            }

            // Create new user
            const user = await User.create({
                firstName: body.firstName,
                lastName: body.lastName,
                email: body.email,
                gender: body.gender,
                jobTitle: body.jobTitle,
                ipAddress: body.ipAddress,
            });

            return res.status(201).json({
                success: true,
                message: "User created successfully",
                data: user,
            });

        } catch (err) {
            return res.status(500).json({
                success: false,
                message: err.message,
            });
        }
    });


// ========================================
// GET ONE + UPDATE + DELETE USER
// ========================================

app.route("/api/users/:id")

    // GET ONE USER
    .get(async (req, res) => {
        try {
            const id = req.params.id;

            const user = await User.findById(id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found",
                });
            }

            return res.status(200).json({
                success: true,
                data: user,
            });

        } catch (err) {
            return res.status(500).json({
                success: false,
                message: err.message,
            });
        }
    })


    // UPDATE ONE USER
    .patch(async (req, res) => {
        try {
            const id = req.params.id;
            const body = req.body;

            const updatedUser = await User.findByIdAndUpdate(
                id,
                body,
                {
                    new: true,
                    runValidators: true,
                }
            );

            if (!updatedUser) {
                return res.status(404).json({
                    success: false,
                    message: "User not found",
                });
            }

            return res.status(200).json({
                success: true,
                message: "User updated successfully",
                data: updatedUser,
            });

        } catch (err) {
            return res.status(500).json({
                success: false,
                message: err.message,
            });
        }
    })


    // DELETE ONE USER
    .delete(async (req, res) => {
        try {
            const id = req.params.id;

            const deletedUser = await User.findByIdAndDelete(id);

            if (!deletedUser) {
                return res.status(404).json({
                    success: false,
                    message: "User not found",
                });
            }

            return res.status(200).json({
                success: true,
                message: "User deleted successfully",
                data: deletedUser,
            });

        } catch (err) {
            return res.status(500).json({
                success: false,
                message: err.message,
            });
        }
    });


// ========================================
// 404 - ROUTE NOT FOUND
// ========================================

app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "Route not found",
    });
});


// ========================================
// START SERVER
// ========================================

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});