const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
} = require("discord.js");
const theme = require("../../config/theme");
const TICKET_CATEGORIES = require("../../utils/ticketCategories");

module.exports = {
    category: "ticket",
    data: new SlashCommandBuilder()
        .setName("ticket-panel")
        .setDescription("Post the ticket creation panel")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
        .addChannelOption(o => o.setName("channel").setDescription("Channel to post the panel in").setRequired(false)),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const target = interaction.options.getChannel("channel") || interaction.channel;

        const embed = new EmbedBuilder()
            .setColor(theme.COLORS.PRIMARY)
            .setAuthor({ name: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setTitle("🎫  Support Center")
            .setDescription([
                "Welcome! Need help? Open a ticket below and our team will be right with you.",
                "",
                "**Available categories:**",
                ...TICKET_CATEGORIES.map(c => `> ${c.emoji}  **${c.label}**\n> ${c.description}`),
                "",
                "─────────────────────────",
                "🟢 Click **Create Ticket** for general support, or use the dropdown to pick a specific category.",
            ].join("\n"))
            .setThumbnail(interaction.guild.iconURL())
            .setFooter({ text: theme.FOOTER.text })
            .setTimestamp();

        const buttonRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("ticket_open_panel")
                .setLabel("Create Ticket")
                .setEmoji("🎫")
                .setStyle(ButtonStyle.Primary),
        );

        const menu = new StringSelectMenuBuilder()
            .setCustomId("ticket_create")
            .setPlaceholder("📂  Or choose a specific category")
            .addOptions(
                TICKET_CATEGORIES.map(c => ({
                    label: c.label,
                    value: c.id,
                    emoji: c.emoji,
                    description: c.description,
                }))
            );

        const menuRow = new ActionRowBuilder().addComponents(menu);

        await target.send({ embeds: [embed], components: [buttonRow, menuRow] });
        await interaction.editReply({ content: `✅ Ticket panel posted in ${target}` });
    },
};
