const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const Infraction = require("../../models/Infraction");
const theme = require("../../config/theme");

module.exports = {
    category: "moderation",
    data: new SlashCommandBuilder()
        .setName("unmute")
        .setDescription("Remove a timeout from a member")
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption(o => o.setName("user").setDescription("User to unmute").setRequired(true))
        .addStringOption(o => o.setName("reason").setDescription("Reason").setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply();

        const target = interaction.options.getMember("user");
        const reason = interaction.options.getString("reason") || "No reason provided.";

        if (!target) return interaction.editReply({ content: "❌ User not found." });
        if (!target.isCommunicationDisabled()) return interaction.editReply({ content: "❌ This user is not muted." });

        await target.timeout(null, reason);
        await Infraction.create({
            guildId: interaction.guild.id,
            userId: target.id,
            moderatorId: interaction.user.id,
            type: "unmute",
            reason,
        });

        const embed = new EmbedBuilder()
            .setColor(theme.COLORS.SUCCESS)
            .setTitle("🔊 Member Unmuted")
            .addFields(
                { name: "User", value: `${target.user.tag} (${target.id})`, inline: true },
                { name: "Moderator", value: interaction.user.tag, inline: true },
                { name: "Reason", value: reason },
            )
            .setTimestamp()
            .setFooter({ text: theme.FOOTER.text });

        await interaction.editReply({ embeds: [embed] });
    },
};
