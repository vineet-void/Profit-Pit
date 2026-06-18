const {
    SlashCommandBuilder,
} = require("discord.js");

const {
    buildHome,
} = require("../../utils/helpBuilder");

module.exports = {

    data: new SlashCommandBuilder()

        .setName("help")

        .setDescription(
            "View all bot commands"
        ),

    async execute(interaction) {

        const home =
            buildHome(interaction.client);

        await interaction.reply(home);

    },

};