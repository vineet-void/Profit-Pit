const { Schema, model } = require("mongoose");

const autoModSchema = new Schema({

    guildId: {
        type: String,
        required: true,
        unique: true,
    },

    enabled: {
        type: Boolean,
        default: false,
    },

    // Anti-spam
    antiSpam: {
        enabled: { type: Boolean, default: false },
        maxMessages: { type: Number, default: 5 },
        interval: { type: Number, default: 5000 }, // ms
        action: { type: String, default: "mute" }, // warn, mute, kick, ban
        muteDuration: { type: Number, default: 60000 }, // ms
    },

    // Anti-links
    antiLinks: {
        enabled: { type: Boolean, default: false },
        whitelist: [{ type: String }],
        action: { type: String, default: "delete" },
    },

    // Anti-caps
    antiCaps: {
        enabled: { type: Boolean, default: false },
        threshold: { type: Number, default: 70 }, // % caps
        minLength: { type: Number, default: 10 },
        action: { type: String, default: "delete" },
    },

    // Banned words
    bannedWords: {
        enabled: { type: Boolean, default: false },
        words: [{ type: String }],
        action: { type: String, default: "delete" },
    },

    // Anti-mentions
    antiMentions: {
        enabled: { type: Boolean, default: false },
        maxMentions: { type: Number, default: 5 },
        action: { type: String, default: "mute" },
    },

    // Exempt roles/channels
    exemptRoles: [{ type: String }],
    exemptChannels: [{ type: String }],

    // Log channel for automod actions
    logChannelId: {
        type: String,
        default: null,
    },

}, { timestamps: true });

module.exports = model("AutoMod", autoModSchema);
