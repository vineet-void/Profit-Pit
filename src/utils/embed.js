const { EmbedBuilder } = require("discord.js");
const THEME = require("../config/theme");

function createEmbed() {
    return new EmbedBuilder()
        .setColor(THEME.COLORS.PRIMARY)
        .setFooter(THEME.FOOTER)
        .setTimestamp();
}

module.exports = createEmbed;