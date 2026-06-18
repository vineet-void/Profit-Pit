const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const theme = require("../../config/theme");

module.exports = {
    category: "moderation",
    data: new SlashCommandBuilder()
        .setName("purge")
        .setDescription("Bulk delete messages")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addIntegerOption(o => o.setName("amount").setDescription("Number of messages to delete (1-100)").setMinValue(1).setMaxValue(100).setRequired(true))
        .addUserOption(o => o.setName("user").setDescription("Only delete messages from this user").setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const amount = interaction.options.getInteger("amount");
        const filterUser = interaction.options.getUser("user");

        let messages = await interaction.channel.messages.fetch({ limit: 100 });

        if (filterUser) {
            messages = messages.filter(m => m.author.id === filterUser.id);
        }

        // Only messages < 14 days old (Discord limit)
        const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
        messages = messages.filter(m => m.createdTimestamp > twoWeeksAgo).first(amount);

        if (!messages.length) {
            return interaction.editReply({ content: "❌ No deletable messages found." });
        }

        const deleted = await interaction.channel.bulkDelete(messages, true);

        const embed = new EmbedBuilder()
            .setColor(theme.COLORS.SUCCESS)
            .setDescription(`🗑️ Deleted **${deleted.size}** message(s)${filterUser ? ` from ${filterUser.tag}` : ""}.`)
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    },
};
