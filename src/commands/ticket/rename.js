const { SlashCommandBuilder } = require("discord.js");
const Ticket = require("../../models/Ticket");

module.exports = {
    category: "ticket",
    data: new SlashCommandBuilder()
        .setName("ticket-rename")
        .setDescription("Rename this ticket channel")
        .addStringOption(o => o.setName("name").setDescription("New channel name").setRequired(true)),

    async execute(interaction) {
        const ticket = await Ticket.findOne({ channelId: interaction.channel.id, status: "open" });
        if (!ticket) return interaction.reply({ content: "❌ This is not an open ticket.", ephemeral: true });

        const name = interaction.options.getString("name").toLowerCase().replace(/\s+/g, "-");
        await interaction.channel.setName(name);
        await interaction.reply({ content: `✅ Renamed ticket to \`${name}\`.` });
    },
};
