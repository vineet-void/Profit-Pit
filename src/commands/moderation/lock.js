const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const theme = require("../../config/theme");

module.exports = {
    category: "moderation",
    data: new SlashCommandBuilder()
        .setName("lock")
        .setDescription("Lock or unlock a channel")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
        .addStringOption(o => o.setName("action").setDescription("lock or unlock").setRequired(true)
            .addChoices({ name: "lock", value: "lock" }, { name: "unlock", value: "unlock" }))
        .addChannelOption(o => o.setName("channel").setDescription("Channel to lock (default: current)").setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply();

        const action = interaction.options.getString("action");
        const channel = interaction.options.getChannel("channel") || interaction.channel;

        await channel.permissionOverwrites.edit(interaction.guild.id, {
            SendMessages: action === "lock" ? false : null,
        });

        const embed = new EmbedBuilder()
            .setColor(action === "lock" ? theme.COLORS.ERROR : theme.COLORS.SUCCESS)
            .setDescription(action === "lock"
                ? `🔒 ${channel} has been **locked**.`
                : `🔓 ${channel} has been **unlocked**.`
            )
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    },
};
