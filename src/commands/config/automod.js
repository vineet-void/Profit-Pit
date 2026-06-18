const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder,
} = require("discord.js");
const AutoMod = require("../../models/AutoMod");
const theme = require("../../config/theme");

module.exports = {
    category: "config",
    data: new SlashCommandBuilder()
        .setName("automod")
        .setDescription("Configure the AutoMod system")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)

        // ── view ──
        .addSubcommand(sub => sub.setName("status").setDescription("View current AutoMod settings"))

        // ── toggle master ──
        .addSubcommand(sub => sub
            .setName("toggle")
            .setDescription("Enable or disable AutoMod entirely")
            .addBooleanOption(o => o.setName("enabled").setDescription("Enable AutoMod?").setRequired(true)))

        // ── anti-spam ──
        .addSubcommand(sub => sub
            .setName("antispam")
            .setDescription("Configure anti-spam")
            .addBooleanOption(o => o.setName("enabled").setDescription("Enable anti-spam?").setRequired(true))
            .addIntegerOption(o => o.setName("max_messages").setDescription("Max messages per interval (default 5)").setRequired(false))
            .addIntegerOption(o => o.setName("interval_seconds").setDescription("Time window in seconds (default 5)").setRequired(false))
            .addStringOption(o => o.setName("action").setDescription("Action to take").setRequired(false)
                .addChoices({ name: "warn", value: "warn" }, { name: "mute", value: "mute" }, { name: "kick", value: "kick" }, { name: "ban", value: "ban" })))

        // ── anti-links ──
        .addSubcommand(sub => sub
            .setName("antilinks")
            .setDescription("Block links")
            .addBooleanOption(o => o.setName("enabled").setDescription("Enable?").setRequired(true))
            .addStringOption(o => o.setName("whitelist").setDescription("Comma-separated allowed domains, e.g. discord.gg,youtube.com").setRequired(false)))

        // ── anti-caps ──
        .addSubcommand(sub => sub
            .setName("anticaps")
            .setDescription("Block excessive caps")
            .addBooleanOption(o => o.setName("enabled").setDescription("Enable?").setRequired(true))
            .addIntegerOption(o => o.setName("threshold").setDescription("Caps % to trigger (default 70)").setRequired(false)))

        // ── banned words ──
        .addSubcommand(sub => sub
            .setName("bannedwords")
            .setDescription("Add/remove banned words")
            .addStringOption(o => o.setName("action").setDescription("add or remove").setRequired(true)
                .addChoices({ name: "add", value: "add" }, { name: "remove", value: "remove" }, { name: "clear", value: "clear" }))
            .addStringOption(o => o.setName("words").setDescription("Comma-separated words").setRequired(false)))

        // ── log channel ──
        .addSubcommand(sub => sub
            .setName("logchannel")
            .setDescription("Set the AutoMod log channel")
            .addChannelOption(o => o.setName("channel").setDescription("Log channel").setRequired(true)))

        // ── exempt ──
        .addSubcommand(sub => sub
            .setName("exempt")
            .setDescription("Exempt a role or channel from AutoMod")
            .addStringOption(o => o.setName("type").setDescription("role or channel").setRequired(true)
                .addChoices({ name: "role", value: "role" }, { name: "channel", value: "channel" }))
            .addStringOption(o => o.setName("action").setDescription("add or remove").setRequired(true)
                .addChoices({ name: "add", value: "add" }, { name: "remove", value: "remove" }))
            .addRoleOption(o => o.setName("role").setDescription("Role to exempt").setRequired(false))
            .addChannelOption(o => o.setName("channel").setDescription("Channel to exempt").setRequired(false))),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const sub = interaction.options.getSubcommand();
        let config = await AutoMod.findOne({ guildId: interaction.guild.id });
        if (!config) config = await AutoMod.create({ guildId: interaction.guild.id });

        if (sub === "status") {
            const embed = new EmbedBuilder()
                .setColor(theme.COLORS.INFO)
                .setTitle("🛡️ AutoMod Status")
                .addFields(
                    { name: "AutoMod", value: config.enabled ? "✅ Enabled" : "❌ Disabled", inline: true },
                    { name: "Anti-Spam", value: config.antiSpam.enabled ? `✅ (max ${config.antiSpam.maxMessages}/${config.antiSpam.interval / 1000}s → ${config.antiSpam.action})` : "❌", inline: true },
                    { name: "Anti-Links", value: config.antiLinks.enabled ? "✅" : "❌", inline: true },
                    { name: "Anti-Caps", value: config.antiCaps.enabled ? `✅ (>${config.antiCaps.threshold}%)` : "❌", inline: true },
                    { name: "Banned Words", value: config.bannedWords.enabled ? `✅ (${config.bannedWords.words.length} words)` : "❌", inline: true },
                    { name: "Anti-Mentions", value: config.antiMentions.enabled ? `✅ (max ${config.antiMentions.maxMentions})` : "❌", inline: true },
                    { name: "Log Channel", value: config.logChannelId ? `<#${config.logChannelId}>` : "Not set", inline: true },
                    { name: "Exempt Roles", value: config.exemptRoles.map(r => `<@&${r}>`).join(", ") || "None", inline: false },
                    { name: "Exempt Channels", value: config.exemptChannels.map(c => `<#${c}>`).join(", ") || "None", inline: false },
                )
                .setTimestamp()
                .setFooter({ text: theme.FOOTER.text });

            return interaction.editReply({ embeds: [embed] });
        }

        if (sub === "toggle") {
            config.enabled = interaction.options.getBoolean("enabled");
            await config.save();
            return interaction.editReply({ content: `✅ AutoMod is now **${config.enabled ? "enabled" : "disabled"}**.` });
        }

        if (sub === "antispam") {
            config.antiSpam.enabled = interaction.options.getBoolean("enabled");
            const max = interaction.options.getInteger("max_messages");
            const interval = interaction.options.getInteger("interval_seconds");
            const action = interaction.options.getString("action");
            if (max) config.antiSpam.maxMessages = max;
            if (interval) config.antiSpam.interval = interval * 1000;
            if (action) config.antiSpam.action = action;
            await config.save();
            return interaction.editReply({ content: `✅ Anti-spam updated.` });
        }

        if (sub === "antilinks") {
            config.antiLinks.enabled = interaction.options.getBoolean("enabled");
            const wl = interaction.options.getString("whitelist");
            if (wl) config.antiLinks.whitelist = wl.split(",").map(s => s.trim());
            await config.save();
            return interaction.editReply({ content: `✅ Anti-links updated.` });
        }

        if (sub === "anticaps") {
            config.antiCaps.enabled = interaction.options.getBoolean("enabled");
            const threshold = interaction.options.getInteger("threshold");
            if (threshold) config.antiCaps.threshold = threshold;
            await config.save();
            return interaction.editReply({ content: `✅ Anti-caps updated.` });
        }

        if (sub === "bannedwords") {
            const action = interaction.options.getString("action");
            const words = interaction.options.getString("words")?.split(",").map(w => w.trim().toLowerCase()) || [];
            if (action === "add") {
                config.bannedWords.words.push(...words);
                config.bannedWords.enabled = true;
            } else if (action === "remove") {
                config.bannedWords.words = config.bannedWords.words.filter(w => !words.includes(w));
            } else if (action === "clear") {
                config.bannedWords.words = [];
            }
            await config.save();
            return interaction.editReply({ content: `✅ Banned words updated. Total: ${config.bannedWords.words.length}` });
        }

        if (sub === "logchannel") {
            const ch = interaction.options.getChannel("channel");
            config.logChannelId = ch.id;
            await config.save();
            return interaction.editReply({ content: `✅ AutoMod logs will be sent to ${ch}.` });
        }

        if (sub === "exempt") {
            const type = interaction.options.getString("type");
            const action = interaction.options.getString("action");
            const role = interaction.options.getRole("role");
            const channel = interaction.options.getChannel("channel");
            const id = type === "role" ? role?.id : channel?.id;
            if (!id) return interaction.editReply({ content: "❌ Provide a role or channel." });

            if (type === "role") {
                if (action === "add" && !config.exemptRoles.includes(id)) config.exemptRoles.push(id);
                else config.exemptRoles = config.exemptRoles.filter(r => r !== id);
            } else {
                if (action === "add" && !config.exemptChannels.includes(id)) config.exemptChannels.push(id);
                else config.exemptChannels = config.exemptChannels.filter(c => c !== id);
            }
            await config.save();
            return interaction.editReply({ content: `✅ Exemption updated.` });
        }
    },
};
