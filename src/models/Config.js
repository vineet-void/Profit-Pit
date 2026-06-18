const mongoose = require("mongoose");

const configSchema = new mongoose.Schema(
  {
    guildId: {
      type: String,
      required: true,
      unique: true,
    },

    prefix: {
      type: String,
      default: "*",
    },

    logChannel: {
      type: String,
      default: null,
    },

    welcomeChannel: {
      type: String,
      default: null,
    },

    leaveChannel: {
      type: String,
      default: null,
    },

    vouchChannel: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Config", configSchema);