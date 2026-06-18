const { Schema, model } = require("mongoose");

const ticketConfigSchema = new Schema({
    guildId: { type: String, required: true, unique: true },
    categoryId: { type: String, default: null },
    staffRoleId: { type: String, default: null },
    seniorStaffRoleId: { type: String, default: null },
    logsChannelId: { type: String, default: null },
    transcriptChannelId: { type: String, default: null },
}, { timestamps: true });

module.exports = model("TicketConfig", ticketConfigSchema);
