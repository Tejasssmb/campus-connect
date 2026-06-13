const User = require("../models/User");

const addNotification = async (userId, message, type, relatedRequest, req = null) => {
  const user = await User.findById(userId);

  const newNotification = {
    message,
    type,
    relatedRequest,
    isRead: false,
    createdAt: new Date()
  };

  user.notifications.push(newNotification);
  await user.save();

  // 🔥 Emit real-time event
  if (req) {
    const io = req.app.get("io");
    const onlineUsers = req.app.get("onlineUsers");

    const socketId = onlineUsers[userId.toString()];

    if (socketId) {
      io.to(socketId).emit("newNotification", newNotification);
    }
  }
};

module.exports = addNotification;