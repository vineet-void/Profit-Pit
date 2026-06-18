const {
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
} = require("discord.js");

const createEmbed = require("./embed");
const CATEGORIES = require("../config/categories");

function buildHome(client) {

    const embed = createEmbed()

        .setTitle("🟣 Profit Pit")

        .setDescription(
            [
                "## Premium Multipurpose Discord Bot",
                "",
                "━━━━━━━━━━━━━━━━━━━━━━",
                "",
                `📦 **Commands:** ${client.commands.size}`,
                `📂 **Categories:** ${Object.keys(CATEGORIES).length}`,
                `🏓 **Ping:** ${client.ws.ping}ms`,
                `🌐 **Servers:** ${client.guilds.cache.size}`,
                "",
                "━━━━━━━━━━━━━━━━━━━━━━",
                "",
                "Select a category below.",
            ].join("\n")
        );

    const menu = new StringSelectMenuBuilder()

        .setCustomId("help_category")

        .setPlaceholder("Choose a category");

    for (const [key, value] of Object.entries(CATEGORIES)) {

        menu.addOptions({

            label: value.name,

            value: key,

            emoji: value.emoji,

        });

    }

    const row = new ActionRowBuilder()

        .addComponents(menu);

    const buttons = new ActionRowBuilder()

        .addComponents(

            new ButtonBuilder()

                .setCustomId("help_home")

                .setLabel("Home")

                .setEmoji("🏠")

                .setStyle(ButtonStyle.Primary)

        );

    return {

        embeds: [embed],

        components: [

            row,

            buttons,

        ],

    };

}

module.exports = {

    buildHome,

};