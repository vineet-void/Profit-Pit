const { Schema, model } = require("mongoose");

const infractionSchema = new Schema({

    guildId: { type: String, required: true },
    userId:  { type: String, required: true },
    moderatorId: { type: String, required: true },
    type: {
        type: String,
        enum: ["warn", "mute", "kick", "ban", "unban", "unmute"],
        required: true,
    },
    reason: { type: String, default: "No reason provided." },
    duration: { type: Number, default: null }, // ms, null = permanent
    expiresAt: { type: Date, default: null },
    active: { type: Boolean, default: true },

}, { timestamps: true });

module.exports = model("Infraction", infractionSchema);
