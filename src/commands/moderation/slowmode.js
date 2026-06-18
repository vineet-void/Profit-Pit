const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const ms = require("ms");
const theme = require("../../config/theme");

module.exports = {
    category: "moderation",
    data: new SlashCommandBuilder()
        .setName("slowmode")
        .setDescription("Set slowmode in this channel")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
        .addStringOption(o => o.setName("duration").setDescription("Duration e.g. 5s, 1m, 6h — or 0 to disable").setRequired(true)),

    async execute(interaction) {
        await interaction.deferReply();

        const input = interaction.options.getString("duration");
        const seconds = input === "0" ? 0 : Math.floor((ms(input) || 0) / 1000);

        if (seconds < 0 || seconds > 21600) {
            return interaction.editReply({ content: "❌ Slowmode must be between 0 and 6 hours." });
        }

        await interaction.channel.setRateLimitPerUser(seconds);

        const embed = new EmbedBuilder()
            .setColor(theme.COLORS.INFO)
            .setDescription(seconds === 0
                ? "🐇 Slowmode **disabled** in this channel."
                : `🐢 Slowmode set to **${input}** in this channel.`
            )
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    },
};
