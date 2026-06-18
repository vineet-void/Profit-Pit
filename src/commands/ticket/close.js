const { SlashCommandBuilder } = require("discord.js");
const { promptCloseTicket } = require("../../handlers/ticketHandler");

module.exports = {
    category: "ticket",
    data: new SlashCommandBuilder()
        .setName("ticket-close")
        .setDescription("Close the current ticket"),

    async execute(interaction) {
        await promptCloseTicket(interaction);
    },
};
