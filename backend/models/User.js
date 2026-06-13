const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,

  role: {
    type: String,
    enum: ["creator", "runner"],
    required: true
  },

  earnings: {
    type: Number,
    default: 0
  },

  notifications: [
    {
      message: String,
      type: String,
      relatedRequest: mongoose.Schema.Types.ObjectId,
      isRead: Boolean,
      createdAt: Date
    }
  ],

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("User", userSchema);