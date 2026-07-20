const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/enclave_portal";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
  });

const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: "General",
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Notice = mongoose.model("Notice", noticeSchema);

app.get("/", (req, res) => {
  res.json({
    message: "Enclave Portal backend is running",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
  });
});

app.get("/api/notices", async (req, res) => {
  try {
    const notices = await Notice.find().sort({ createdAt: -1 });
    res.status(200).json(notices);
  } catch (error) {
    console.error("Fetch notices error:", error.message);

    res.status(500).json({
      message: "Unable to fetch notices",
    });
  }
});

app.post("/api/notices", async (req, res) => {
  try {
    const { title, category, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: "Title and description are required",
      });
    }

    const notice = await Notice.create({
      title,
      category: category || "General",
      description,
    });

    res.status(201).json(notice);
  } catch (error) {
    console.error("Create notice error:", error.message);

    res.status(500).json({
      message: "Unable to create notice",
    });
  }
});

app.delete("/api/notices/:id", async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);

    if (!notice) {
      return res.status(404).json({
        message: "Notice not found",
      });
    }

    res.status(200).json({
      message: "Notice deleted successfully",
    });
  } catch (error) {
    console.error("Delete notice error:", error.message);

    res.status(500).json({
      message: "Unable to delete notice",
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend server running on port ${PORT}`);
});  