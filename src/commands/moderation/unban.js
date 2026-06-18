const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const Infraction = require("../../models/Infraction");
const theme = require("../../config/theme");

module.exports = {
    category: "moderation",
    data: new SlashCommandBuilder()
        .setName("unban")
        .setDescription("Unban a user from the server")
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .addStringOption(o => o.setName("user_id").setDescription("User ID to unban").setRequired(true))
        .addStringOption(o => o.setName("reason").setDescription("Reason").setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply();

        const userId = interaction.options.getString("user_id");
        const reason = interaction.options.getString("reason") || "No reason provided.";

        try {
            const ban = await interaction.guild.bans.fetch(userId).catch(() => null);
            if (!ban) return interaction.editReply({ content: "❌ This user is not banned." });

            await interaction.guild.members.unban(userId, reason);
            await Infraction.create({
                guildId: interaction.guild.id,
                userId,
                moderatorId: interaction.user.id,
                type: "unban",
                reason,
            });

            const embed = new EmbedBuilder()
                .setColor(theme.COLORS.SUCCESS)
                .setTitle("✅ User Unbanned")
                .addFields(
                    { name: "User", value: `${ban.user.tag} (${userId})`, inline: true },
                    { name: "Moderator", value: interaction.user.tag, inline: true },
                    { name: "Reason", value: reason },
                )
                .setTimestamp()
                .setFooter({ text: theme.FOOTER.text });

            await interaction.editReply({ embeds: [embed] });
        } catch (err) {
            console.error(err);
            await interaction.editReply({ content: "❌ Failed to unban. Check the user ID." });
        }
    },
};
