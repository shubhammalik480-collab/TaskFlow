const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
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

        password: {
            type: String,
            required: true,
            minlength: 8,
        },

        avatar: {
            type: String,
            default: "",
        },
        role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
},

isActive: {
    type: Boolean,
    default: true,
},

notificationPreferences: {
    taskAssigned: {
        type: Boolean,
        default: true,
    },
    taskUpdated: {
        type: Boolean,
        default: true,
    },
    taskCompleted: {
        type: Boolean,
        default: true,
    },
},
    },
    {
        timestamps: true,
    }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
