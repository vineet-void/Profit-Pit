const mongoose = require("mongoose");

const triggerSchema = new mongoose.Schema(
  {
    guildId: {
      type: String,
      required: true,
    },

    name: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    content: {
      text: {
        type: String,
        default: "",
      },

      image: {
        type: String,
        default: null,
      },

      color: {
        type: String,
        default: "#5865F2",
      },

      footer: {
        type: String,
        default: "",
      },

      thumbnail: {
        type: String,
        default: null,
      },
    },

    createdBy: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate trigger names in the same server
triggerSchema.index(
  {
    guildId: 1,
    name: 1,
  },
  {
    unique: true,
  }
);

module.exports = mongoose.model("Trigger", triggerSchema);