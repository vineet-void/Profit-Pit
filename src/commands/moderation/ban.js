const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const Infraction = require("../../models/Infraction");
const theme = require("../../config/theme");

module.exports = {
    category: "moderation",
    data: new SlashCommandBuilder()
        .setName("ban")
        .setDescription("Ban a member from the server")
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .addUserOption(o => o.setName("user").setDescription("User to ban").setRequired(true))
        .addStringOption(o => o.setName("reason").setDescription("Reason for ban").setRequired(false))
        .addIntegerOption(o => o.setName("delete_days").setDescription("Days of messages to delete (0-7)").setMinValue(0).setMaxValue(7).setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply();

        const target = interaction.options.getUser("user");
        const reason = interaction.options.getString("reason") || "No reason provided.";
        const deleteDays = interaction.options.getInteger("delete_days") ?? 0;

        const member = await interaction.guild.members.fetch(target.id).catch(() => null);

        if (member) {
            if (!member.bannable) {
                return interaction.editReply({ content: "❌ I cannot ban this user (missing permissions or higher role)." });
            }
            if (member.roles.highest.position >= interaction.member.roles.highest.position) {
                return interaction.editReply({ content: "❌ You cannot ban someone with an equal or higher role." });
            }
        }

        try {
            await target.send({
                embeds: [new EmbedBuilder()
                    .setColor(theme.COLORS.ERROR)
                    .setTitle(`🔨 You were banned from ${interaction.guild.name}`)
                    .addFields(
                        { name: "Reason", value: reason },
                        { name: "Moderator", value: interaction.user.tag },
                    )
                    .setTimestamp()]
            }).catch(() => {});

            await interaction.guild.members.ban(target.id, { reason, deleteMessageDays: deleteDays });

            await Infraction.create({
                guildId: interaction.guild.id,
                userId: target.id,
                moderatorId: interaction.user.id,
                type: "ban",
                reason,
            });

            const embed = new EmbedBuilder()
                .setColor(theme.COLORS.ERROR)
                .setTitle("🔨 Member Banned")
                .addFields(
                    { name: "User", value: `${target.tag} (${target.id})`, inline: true },
                    { name: "Moderator", value: interaction.user.tag, inline: true },
                    { name: "Reason", value: reason },
                )
                .setThumbnail(target.displayAvatarURL())
                .setTimestamp()
                .setFooter({ text: theme.FOOTER.text });

            await interaction.editReply({ embeds: [embed] });
        } catch (err) {
            console.error(err);
            await interaction.editReply({ content: "❌ Failed to ban the user." });
        }
    },
};
