const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const Infraction = require("../../models/Infraction");
const theme = require("../../config/theme");

module.exports = {
    category: "moderation",
    data: new SlashCommandBuilder()
        .setName("kick")
        .setDescription("Kick a member from the server")
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
        .addUserOption(o => o.setName("user").setDescription("User to kick").setRequired(true))
        .addStringOption(o => o.setName("reason").setDescription("Reason").setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply();

        const target = interaction.options.getMember("user");
        const reason = interaction.options.getString("reason") || "No reason provided.";

        if (!target) return interaction.editReply({ content: "❌ User not found in this server." });
        if (!target.kickable) return interaction.editReply({ content: "❌ I cannot kick this user." });
        if (target.roles.highest.position >= interaction.member.roles.highest.position) {
            return interaction.editReply({ content: "❌ You cannot kick someone with an equal or higher role." });
        }

        await target.user.send({
            embeds: [new EmbedBuilder()
                .setColor(theme.COLORS.WARNING)
                .setTitle(`👢 You were kicked from ${interaction.guild.name}`)
                .addFields({ name: "Reason", value: reason }, { name: "Moderator", value: interaction.user.tag })
                .setTimestamp()]
        }).catch(() => {});

        await target.kick(reason);
        await Infraction.create({
            guildId: interaction.guild.id,
            userId: target.id,
            moderatorId: interaction.user.id,
            type: "kick",
            reason,
        });

        const embed = new EmbedBuilder()
            .setColor(theme.COLORS.WARNING)
            .setTitle("👢 Member Kicked")
            .addFields(
                { name: "User", value: `${target.user.tag} (${target.id})`, inline: true },
                { name: "Moderator", value: interaction.user.tag, inline: true },
                { name: "Reason", value: reason },
            )
            .setThumbnail(target.user.displayAvatarURL())
            .setTimestamp()
            .setFooter({ text: theme.FOOTER.text });

        await interaction.editReply({ embeds: [embed] });
    },
};
