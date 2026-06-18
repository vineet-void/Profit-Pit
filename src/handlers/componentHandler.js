const { buildHome } = require("../utils/helpBuilder");
const createEmbed = require("../utils/embed");
const CATEGORIES = require("../config/categories");
const {
    openTicket,
    promptCloseTicket,
    closeTicket,
    claimTicket,
    unclaimTicket,
    sendTranscript,
} = require("./ticketHandler");

module.exports = async (interaction) => {

    // ── Buttons ────────────────────────────────────
    if (interaction.isButton()) {

        if (interaction.customId === "help_home") {
            return interaction.update(buildHome(interaction.client));
        }

        if (interaction.customId === "ticket_open_panel") {
            return openTicket(interaction, "general");
        }

        if (interaction.customId === "ticket_close") {
            return promptCloseTicket(interaction);
        }

        if (interaction.customId === "ticket_claim") {
            return claimTicket(interaction);
        }

        if (interaction.customId === "ticket_unclaim") {
            return unclaimTicket(interaction);
        }

        if (interaction.customId === "ticket_transcript") {
            return sendTranscript(interaction);
        }

        return;
    }

    // ── Select Menus ───────────────────────────────
    if (interaction.isStringSelectMenu()) {

        if (interaction.customId === "ticket_create") {
            const categoryId = interaction.values[0];
            return openTicket(interaction, categoryId);
        }

        if (interaction.customId !== "help_category") return;

        const category = interaction.values[0];
        const categoryInfo = CATEGORIES[category];
        if (!categoryInfo) return;

        const commands = [...interaction.client.commands.values()]
            .filter(command => command.category === category)
            .sort((a, b) => a.data.name.localeCompare(b.data.name));

        const embed = createEmbed()
            .setTitle(`${categoryInfo.emoji} ${categoryInfo.name} Commands`)
            .setDescription(
                commands.length
                    ? commands.map(command => `• \`/${command.data.name}\``).join("\n")
                    : "No commands found."
            )
            .addFields({ name: "Total Commands", value: String(commands.length), inline: false });

        return interaction.update({
            embeds: [embed],
            components: buildHome(interaction.client).components,
        });
    }

    // ── Modals ─────────────────────────────────────
    if (interaction.isModalSubmit()) {

        if (interaction.customId === "ticket_close_modal") {
            const reason = interaction.fields.getTextInputValue("close_reason");
            return closeTicket(interaction, reason);
        }

        return;
    }
};
