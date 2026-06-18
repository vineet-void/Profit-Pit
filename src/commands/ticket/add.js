const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const Ticket = require("../../models/Ticket");

module.exports = {
    category: "ticket",
    data: new SlashCommandBuilder()
        .setName("ticket-add")
        .setDescription("Add a user to this ticket")
        .addUserOption(o => o.setName("user").setDescription("User to add").setRequired(true)),

    async execute(interaction) {
        const ticket = await Ticket.findOne({ channelId: interaction.channel.id, status: "open" });
        if (!ticket) return interaction.reply({ content: "❌ This is not an open ticket.", ephemeral: true });

        const user = interaction.options.getUser("user");
        await interaction.channel.permissionOverwrites.edit(user.id, {
            ViewChannel: true,
            SendMessages: true,
            ReadMessageHistory: true,
        });

        await interaction.reply({ content: `✅ Added ${user} to this ticket.` });
    },
};
