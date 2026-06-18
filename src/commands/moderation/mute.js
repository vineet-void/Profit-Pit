const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const Infraction = require("../../models/Infraction");
const ms = require("ms");
const theme = require("../../config/theme");

module.exports = {
    category: "moderation",
    data: new SlashCommandBuilder()
        .setName("mute")
        .setDescription("Timeout (mute) a member")
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption(o => o.setName("user").setDescription("User to mute").setRequired(true))
        .addStringOption(o => o.setName("duration").setDescription("Duration e.g. 10m, 1h, 1d (max 28d)").setRequired(true))
        .addStringOption(o => o.setName("reason").setDescription("Reason").setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply();

        const target = interaction.options.getMember("user");
        const durationStr = interaction.options.getString("duration");
        const reason = interaction.options.getString("reason") || "No reason provided.";

        if (!target) return interaction.editReply({ content: "❌ User not found." });
        if (!target.moderatable) return interaction.editReply({ content: "❌ I cannot mute this user." });

        const duration = ms(durationStr);
        if (!duration || duration > ms("28d")) {
            return interaction.editReply({ content: "❌ Invalid duration. Use formats like `10m`, `1h`, `7d`. Max is 28 days." });
        }

        await target.timeout(duration, reason);
        await Infraction.create({
            guildId: interaction.guild.id,
            userId: target.id,
            moderatorId: interaction.user.id,
            type: "mute",
            reason,
            duration,
            expiresAt: new Date(Date.now() + duration),
        });

        await target.user.send({
            embeds: [new EmbedBuilder()
                .setColor(theme.COLORS.WARNING)
                .setTitle(`🔇 You were muted in ${interaction.guild.name}`)
                .addFields(
                    { name: "Duration", value: durationStr },
                    { name: "Reason", value: reason },
                    { name: "Moderator", value: interaction.user.tag },
                )
                .setTimestamp()]
        }).catch(() => {});

        const embed = new EmbedBuilder()
            .setColor(theme.COLORS.WARNING)
            .setTitle("🔇 Member Muted")
            .addFields(
                { name: "User", value: `${target.user.tag} (${target.id})`, inline: true },
                { name: "Duration", value: durationStr, inline: true },
                { name: "Moderator", value: interaction.user.tag, inline: true },
                { name: "Reason", value: reason },
            )
            .setTimestamp()
            .setFooter({ text: theme.FOOTER.text });

        await interaction.editReply({ embeds: [embed] });
    },
};
