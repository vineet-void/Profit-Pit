const { Schema, model } = require("mongoose");

const vouchSchema = new Schema(
  {
    guildId: {
      type: String,
      required: true,
    },

    giverId: {
      type: String,
      required: true,
    },

    receiverId: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    imageUrl: {
      type: String,
      default: null,
    },

    anonymous: {
      type: Boolean,
      default: false,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

module.exports = model("Vouch", vouchSchema);