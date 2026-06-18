const { SlashCommandBuilder } = require("discord.js");
const Ticket = require("../../models/Ticket");

module.exports = {
    category: "ticket",
    data: new SlashCommandBuilder()
        .setName("ticket-remove")
        .setDescription("Remove a user from this ticket")
        .addUserOption(o => o.setName("user").setDescription("User to remove").setRequired(true)),

    async execute(interaction) {
        const ticket = await Ticket.findOne({ channelId: interaction.channel.id, status: "open" });
        if (!ticket) return interaction.reply({ content: "❌ This is not an open ticket.", ephemeral: true });

        const user = interaction.options.getUser("user");
        if (user.id === ticket.creatorId) {
            return interaction.reply({ content: "❌ You cannot remove the ticket creator.", ephemeral: true });
        }

        await interaction.channel.permissionOverwrites.delete(user.id);
        await interaction.reply({ content: `✅ Removed ${user} from this ticket.` });
    },
};
