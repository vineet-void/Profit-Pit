const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const Infraction = require("../../models/Infraction");
const theme = require("../../config/theme");

module.exports = {
    category: "moderation",
    data: new SlashCommandBuilder()
        .setName("warn")
        .setDescription("Warn a member")
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption(o => o.setName("user").setDescription("User to warn").setRequired(true))
        .addStringOption(o => o.setName("reason").setDescription("Reason").setRequired(true)),

    async execute(interaction) {
        await interaction.deferReply();

        const target = interaction.options.getUser("user");
        const reason = interaction.options.getString("reason");

        const infraction = await Infraction.create({
            guildId: interaction.guild.id,
            userId: target.id,
            moderatorId: interaction.user.id,
            type: "warn",
            reason,
        });

        const warnCount = await Infraction.countDocuments({
            guildId: interaction.guild.id,
            userId: target.id,
            type: "warn",
        });

        await target.send({
            embeds: [new EmbedBuilder()
                .setColor(theme.COLORS.WARNING)
                .setTitle(`⚠️ You received a warning in ${interaction.guild.name}`)
                .addFields(
                    { name: "Reason", value: reason },
                    { name: "Moderator", value: interaction.user.tag },
                    { name: "Total Warnings", value: String(warnCount) },
                )
                .setTimestamp()]
        }).catch(() => {});

        const embed = new EmbedBuilder()
            .setColor(theme.COLORS.WARNING)
            .setTitle("⚠️ Member Warned")
            .addFields(
                { name: "User", value: `${target.tag} (${target.id})`, inline: true },
                { name: "Moderator", value: interaction.user.tag, inline: true },
                { name: "Total Warnings", value: String(warnCount), inline: true },
                { name: "Reason", value: reason },
            )
            .setFooter({ text: `Infraction ID: ${infraction._id}` })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    },
};
