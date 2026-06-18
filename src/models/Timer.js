const mongoose = require("mongoose");

const timerSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    guildId: { type: String, required: true },
    channelId: { type: String, required: true },
    messageId: { type: String, default: null },
    message: { type: String, default: "⏰ Time's up!" },
    endTime: { type: Date, required: true },
    live: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Timer", timerSchema);
