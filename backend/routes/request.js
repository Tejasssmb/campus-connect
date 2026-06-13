const express = require("express");
const router = express.Router();
const Request = require("../models/Request");
const authMiddleware = require("../middleware/authMiddleware");
const mongoose = require("mongoose");
const addNotification = require("../utils/addNotification");


// ===============================
// 🟢 CREATE REQUEST
// ===============================
router.post("/create", authMiddleware, async (req, res, next) => {
  try {
    const { title, description, reward, location } = req.body;

    if (!title || !description || !reward || !location) {
      const error = new Error("All fields are required");
      error.statusCode = 400;
      return next(error);
    }

    if (reward <= 0) {
      const error = new Error("Reward must be greater than 0");
      error.statusCode = 400;
      return next(error);
    }

    const newRequest = new Request({
      title,
      description,
      reward,
      location,
      createdBy: req.user.id
    });

    await newRequest.save();

    const populatedRequest = await newRequest.populate("createdBy", "name email");

    res.status(201).json({
      success: true,
      message: "Request created successfully 🚀",
      request: populatedRequest
    });

  } catch (error) {
    next(error);
  }
});
// ===============================
// 🟢 GET OPEN REQUESTS
// ===============================
router.get("/", authMiddleware, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    const { status, sort, search } = req.query;
   const userId = req.user.id;
const mongoose = require("mongoose");



let filter = {};

// -------- OPEN FILTER --------
if (status === "open") {
  filter = { status: "open" };
}

// -------- COMPLETED FILTER --------
else if (status === "completed") {
  filter = {
    status: "completed",
    acceptedBy: userId
  };
}

// -------- DEFAULT (ALL FILTER) --------
else {
  filter = {
    $or: [
      { status: "open" },
      { createdBy: userId },
      { acceptedBy: userId }
    ]
  };
}

// -------- SEARCH --------
if (search) {
  filter.title = { $regex: search, $options: "i" };
}
    // Sorting logic
    let sortOption = { createdAt: -1 }; // default newest first

    if (sort) {
      if (sort === "reward") sortOption = { reward: 1 };
      if (sort === "-reward") sortOption = { reward: -1 };
      if (sort === "createdAt") sortOption = { createdAt: 1 };
      if (sort === "-createdAt") sortOption = { createdAt: -1 };
    }

    const total = await Request.countDocuments(filter);

    const requests = await Request.find(filter)
      .populate("createdBy", "name email")
      .populate("acceptedBy", "name email")
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      requests
    });

  } catch (error) {
    next(error);
  }
});
// ===============================
// 🟢 ACCEPT REQUEST
// ===============================
router.put("/accept/:id", authMiddleware, async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      const error = new Error("Request not found");
      error.statusCode = 404;
      return next(error);
    }

    if (request.status !== "open") {
      const error = new Error("Request already accepted or completed");
      error.statusCode = 400;
      return next(error);
    }

    if (request.createdBy.toString() === req.user.id) {
      const error = new Error("You cannot accept your own request");
      error.statusCode = 400;
      return next(error);
    }

    request.status = "accepted";
    request.acceptedBy = req.user.id;

    await request.save();
    console.log("Creator ID:", request.createdBy);
    await addNotification(
  request.createdBy,
  `Your request "${request.title}" was accepted 🤝`,
  "accepted",
  request._id,
  req
);

    const updatedRequest = await Request.findById(request._id)
      .populate("createdBy", "name email")
      .populate("acceptedBy", "name email");

    res.json({
      success: true,
      message: "Request accepted successfully 🤝",
      request: updatedRequest
    });

  } catch (error) {
    next(error);
  }
});
// ===============================
// 🟢 GET MY CREATED REQUESTS
// ===============================
router.get("/my-requests", authMiddleware, async (req, res) => {
  try {
    const requests = await Request.find({ createdBy: req.user.id })
      .populate("createdBy", "name email")   // 👈 ADD THIS
      .populate("acceptedBy", "name email")
      .sort({ createdAt: -1 });

    res.json(requests);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});


// ===============================
// 🟢 GET MY ACCEPTED REQUESTS
// ===============================
router.get("/my-accepted", authMiddleware, async (req, res) => {
  try {
    const requests = await Request.find({ acceptedBy: req.user.id })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json(requests);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});
// ===============================
// 🟢 MARK REQUEST AS COMPLETED (Runner)
// ===============================
router.put("/complete/:id", authMiddleware, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "accepted") {
      return res.status(400).json({ message: "Only accepted requests can be completed" });
    }

    if (!request.acceptedBy || request.acceptedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Only the accepted user can complete this request" });
    }

    request.status = "pending_confirmation";
    await request.save();
    await addNotification(
  request.createdBy,
  `Your request "${request.title}" was marked as completed ⏳`,
  "pending_confirmation",
  request._id,
  req
);
console.log("Complete notification sent to:", request.createdBy);
    res.json({
      message: "Waiting for creator confirmation ⏳",
      request
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});

// ===============================
// 🟢 MARK REQUEST COMPLETED
// ===============================
router.put("/confirm/:id", authMiddleware, async (req, res) => {
  console.log("CONFIRM ROUTE HIT");
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "pending_confirmation") {
      return res.status(400).json({ message: "Request is not waiting for confirmation" });
    }

    if (request.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Only creator can confirm this request" });
    }

    request.status = "completed";
    await request.save();
    await addNotification(
  request.acceptedBy,
  `Your delivery for "${request.title}" was confirmed ✅`,
  "completed",
  request._id,
  req
);

    const User = require("../models/User");
    const acceptedUser = await User.findById(request.acceptedBy);

    acceptedUser.earnings += request.reward;
    await acceptedUser.save();

    res.json({ message: "Request confirmed and earnings added ✅" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});

// ===============================
// 🟢 CANCEL REQUEST
// ===============================
router.put("/cancel/:id", authMiddleware, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "open") {
      return res.status(400).json({ message: "Only open requests can be cancelled" });
    }

    if (request.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Only the creator can cancel this request" });
    }

    request.status = "cancelled";
    await request.save();
    if (request.acceptedBy) {
  await addNotification(
    request.acceptedBy,
    `The request "${request.title}" was cancelled ❌`,
    "cancelled",
    request._id,
    req
  );
}

    res.json({
      message: "Request cancelled successfully ❌",
      request
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});
// ===============================
// 🟢 GET PROFILE
// ===============================
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const User = require("../models/User");

    const user = await User.findById(req.user.id).select("-password");

    res.json(user);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});
// ===============================
// 🟢 GET NOTIFICATIONS
// ===============================
router.get("/notifications", authMiddleware, async (req, res) => {
  try {
    const User = require("../models/User");

    const user = await User.findById(req.user.id)
      .select("notifications");

    const sortedNotifications = user.notifications
      .sort((a, b) => b.createdAt - a.createdAt);

    const unreadCount = sortedNotifications.filter(n => !n.isRead).length;

    res.json({
      notifications: sortedNotifications,
      unreadCount
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});
// ===============================
// 🟢 MARK ALL NOTIFICATIONS AS READ
// ===============================
router.put("/notifications/read", authMiddleware, async (req, res) => {
  try {
    const User = require("../models/User");

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.notifications.forEach(n => {
      n.isRead = true;
    });

    await user.save();

    res.json({ message: "Notifications marked as read" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});
// ===============================
// 🟢 GET SINGLE REQUEST
// ===============================
router.get("/single/:id", authMiddleware, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("acceptedBy", "name email");

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.json(request);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});
// ===============================
// 🟢 DELETE REQUEST
// ===============================
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (request.status === "completed") {
      return res.status(400).json({
        message: "Completed requests cannot be deleted"
      });
    }

    await request.deleteOne();

    res.json({ message: "Request deleted successfully 🗑️" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
});
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    console.log("EDIT ROUTE HIT", req.params.id);
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (request.status !== "open") {
      return res.status(400).json({ message: "Only open requests can be edited" });
    }

    const { title, description, reward, location } = req.body;

    request.title = title;
    request.description = description;
    request.reward = reward;
    request.location = location;

    await request.save();

    res.json({ message: "Request updated successfully" });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;