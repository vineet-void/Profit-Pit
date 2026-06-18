const { Schema, model } = require("mongoose");

const ticketSchema = new Schema({
    guildId: { type: String, required: true },
    channelId: { type: String, required: true, unique: true },
    creatorId: { type: String, required: true },
    category: { type: String, required: true },
    claimedBy: { type: String, default: null },
    status: { type: String, default: "open" },
    closeReason: { type: String, default: null },
}, { timestamps: true });

module.exports = model("Ticket", ticketSchema);
