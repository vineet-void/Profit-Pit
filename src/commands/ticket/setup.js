const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const TicketConfig = require("../../models/TicketConfig");
const theme = require("../../config/theme");

module.exports = {
    category: "ticket",
    data: new SlashCommandBuilder()
        .setName("ticket-setup")
        .setDescription("Configure the ticket system")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(o => o.setName("category").setDescription("Discord category to create tickets under").setRequired(true))
        .addRoleOption(o => o.setName("staff_role").setDescription("Staff role that can see tickets").setRequired(true))
        .addChannelOption(o => o.setName("logs").setDescription("Channel for ticket open/close logs").setRequired(false))
        .addChannelOption(o => o.setName("transcripts").setDescription("Dedicated channel to receive HTML transcripts").setRequired(false))
        .addRoleOption(o => o.setName("senior_staff").setDescription("Senior staff role").setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const category = interaction.options.getChannel("category");
        const staffRole = interaction.options.getRole("staff_role");
        const logs = interaction.options.getChannel("logs");
        const transcripts = interaction.options.getChannel("transcripts");
        const seniorStaff = interaction.options.getRole("senior_staff");

        await TicketConfig.findOneAndUpdate(
            { guildId: interaction.guild.id },
            {
                guildId: interaction.guild.id,
                categoryId: category.id,
                staffRoleId: staffRole.id,
                logsChannelId: logs?.id || null,
                transcriptChannelId: transcripts?.id || null,
                seniorStaffRoleId: seniorStaff?.id || null,
            },
            { upsert: true, new: true }
        );

        const embed = new EmbedBuilder()
            .setColor(theme.COLORS.SUCCESS)
            .setTitle("✅ Ticket System Configured")
            .addFields(
                { name: "Category", value: category.toString(), inline: true },
                { name: "Staff Role", value: staffRole.toString(), inline: true },
                { name: "Logs Channel", value: logs?.toString() || "Not set", inline: true },
                { name: "Transcript Channel", value: transcripts?.toString() || "Not set", inline: true },
                { name: "Senior Staff", value: seniorStaff?.toString() || "Not set", inline: true },
            )
            .setFooter({ text: theme.FOOTER.text })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    },
};
