const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const Infraction = require("../../models/Infraction");
const theme = require("../../config/theme");

module.exports = {
    category: "moderation",
    data: new SlashCommandBuilder()
        .setName("warnings")
        .setDescription("View infractions for a user")
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption(o => o.setName("user").setDescription("User to check").setRequired(true)),

    async execute(interaction) {
        await interaction.deferReply();

        const target = interaction.options.getUser("user");
        const infractions = await Infraction.find({
            guildId: interaction.guild.id,
            userId: target.id,
        }).sort({ createdAt: -1 }).limit(10);

        if (!infractions.length) {
            return interaction.editReply({ content: `✅ ${target.tag} has no infractions.` });
        }

        const list = infractions.map((i, idx) =>
            `**#${idx + 1}** \`${i.type.toUpperCase()}\` — ${i.reason}\n> <t:${Math.floor(i.createdAt / 1000)}:R> by <@${i.moderatorId}>`
        ).join("\n\n");

        const embed = new EmbedBuilder()
            .setColor(theme.COLORS.WARNING)
            .setTitle(`📋 Infractions — ${target.tag}`)
            .setDescription(list)
            .setThumbnail(target.displayAvatarURL())
            .setFooter({ text: `Showing last ${infractions.length} records` })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    },
};
