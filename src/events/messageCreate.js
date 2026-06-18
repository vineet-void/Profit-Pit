const { EmbedBuilder } = require("discord.js");
const Config = require("../models/Config");
const Trigger = require("../models/Trigger");
const { handleAutoMod } = require("../handlers/autoModHandler");

module.exports = {
    name: "messageCreate",

    async execute(message) {
        if (message.author.bot) return;
        if (!message.guild) return;

        // ── AutoMod ──────────────────────────────────
        await handleAutoMod(message);

        // ── Prefix Triggers ──────────────────────────
        let config = await Config.findOne({ guildId: message.guild.id });
        if (!config) {
            config = await Config.create({ guildId: message.guild.id, prefix: "*" });
        }

        const prefix = config.prefix;
        if (!message.content.startsWith(prefix)) return;

        const triggerName = message.content.slice(prefix.length).trim().toLowerCase();
        if (!triggerName.length) return;

        const trigger = await Trigger.findOne({ guildId: message.guild.id, name: triggerName });
        if (!trigger) return;

        const embed = new EmbedBuilder()
            .setDescription(trigger.content.text)
            .setColor(trigger.content.color);

        if (trigger.content.footer) embed.setFooter({ text: trigger.content.footer });
        if (trigger.content.image) embed.setImage(trigger.content.image);
        if (trigger.content.thumbnail) embed.setThumbnail(trigger.content.thumbnail);

        await message.channel.send({ embeds: [embed] });
    },
};
