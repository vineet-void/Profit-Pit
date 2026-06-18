const {
    ChannelType,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
} = require("discord.js");

const Ticket = require("../models/Ticket");
const TicketConfig = require("../models/TicketConfig");
const theme = require("../config/theme");
const TICKET_CATEGORIES = require("../utils/ticketCategories");
const { generateTranscript } = require("../utils/transcript");

function ticketControlRow(claimed) {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId("ticket_close")
            .setLabel("Close")
            .setEmoji("🔒")
            .setStyle(ButtonStyle.Danger),
        claimed
            ? new ButtonBuilder()
                .setCustomId("ticket_unclaim")
                .setLabel("Unclaim")
                .setEmoji("↩️")
                .setStyle(ButtonStyle.Secondary)
            : new ButtonBuilder()
                .setCustomId("ticket_claim")
                .setLabel("Claim")
                .setEmoji("🙋")
                .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
            .setCustomId("ticket_transcript")
            .setLabel("Transcript")
            .setEmoji("📄")
            .setStyle(ButtonStyle.Secondary),
    );
}

// ──────────────────────────────────────────
// Open a ticket
// ──────────────────────────────────────────
async function openTicket(interaction, categoryId) {

    await interaction.deferReply({ ephemeral: true });

    const config = await TicketConfig.findOne({ guildId: interaction.guild.id });
    if (!config?.categoryId) {
        return interaction.editReply({ content: "❌ Ticket system is not configured yet. Ask an admin to run `/ticket-setup`." });
    }

    const categoryInfo = TICKET_CATEGORIES.find(c => c.id === categoryId);
    if (!categoryInfo) return interaction.editReply({ content: "❌ Invalid ticket category." });

    const existing = await Ticket.findOne({
        guildId: interaction.guild.id,
        creatorId: interaction.user.id,
        status: "open",
    });

    if (existing) {
        const ch = interaction.guild.channels.cache.get(existing.channelId);
        return interaction.editReply({
            content: ch
                ? `❌ You already have an open ticket: <#${existing.channelId}>`
                : "❌ You already have an open ticket.",
        });
    }

    const count = await Ticket.countDocuments({ guildId: interaction.guild.id }) + 1;
    const channelName = `ticket-${String(count).padStart(4, "0")}`;

    const permissionOverwrites = [
        { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
        {
            id: interaction.user.id,
            allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.AttachFiles,
            ],
        },
    ];

    if (config.staffRoleId) {
        permissionOverwrites.push({
            id: config.staffRoleId,
            allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.ManageMessages,
                PermissionFlagsBits.AttachFiles,
            ],
        });
    }

    if (config.seniorStaffRoleId && config.seniorStaffRoleId !== config.staffRoleId) {
        permissionOverwrites.push({
            id: config.seniorStaffRoleId,
            allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.ManageMessages,
                PermissionFlagsBits.AttachFiles,
            ],
        });
    }

    const channel = await interaction.guild.channels.create({
        name: channelName,
        type: ChannelType.GuildText,
        parent: config.categoryId,
        permissionOverwrites,
        topic: `Ticket by ${interaction.user.tag} | Category: ${categoryInfo.label}`,
    });

    await Ticket.create({
        guildId: interaction.guild.id,
        channelId: channel.id,
        creatorId: interaction.user.id,
        category: categoryId,
    });

    const embed = new EmbedBuilder()
        .setColor(theme.COLORS.PRIMARY)
        .setAuthor({ name: `Ticket #${String(count).padStart(4, "0")}`, iconURL: interaction.guild.iconURL() })
        .setTitle(`${categoryInfo.emoji}  ${categoryInfo.label}`)
        .setDescription([
            `### 👋 Welcome, ${interaction.user.username}!`,
            "",
            "Our team has been notified and will be with you shortly.",
            "Please describe your issue in as much detail as possible below.",
            "",
            "┌─────────────────────────┐",
            `│ 📂 **Category:** ${categoryInfo.label}`,
            `│ 👤 **Opened by:** ${interaction.user}`,
            `│ 🕐 **Opened:** <t:${Math.floor(Date.now() / 1000)}:R>`,
            "└─────────────────────────┘",
        ].join("\n"))
        .setThumbnail(interaction.user.displayAvatarURL())
        .setFooter({ text: theme.FOOTER.text })
        .setTimestamp();

    const mention = config.staffRoleId ? `<@&${config.staffRoleId}>` : "";
    await channel.send({
        content: `${interaction.user} ${mention}`,
        embeds: [embed],
        components: [ticketControlRow(false)],
    });

    await interaction.editReply({
        embeds: [new EmbedBuilder()
            .setColor(theme.COLORS.SUCCESS)
            .setDescription(`✅ Your ticket has been created → <#${channel.id}>`)],
    });
}

// ──────────────────────────────────────────
// Prompt close (modal for reason)
// ──────────────────────────────────────────
async function promptCloseTicket(interaction) {

    const ticket = await Ticket.findOne({
        guildId: interaction.guild.id,
        channelId: interaction.channel.id,
        status: "open",
    });

    if (!ticket) {
        return interaction.reply({ content: "❌ This is not an open ticket channel.", ephemeral: true });
    }

    const modal = new ModalBuilder()
        .setCustomId("ticket_close_modal")
        .setTitle("Close Ticket");

    const reasonInput = new TextInputBuilder()
        .setCustomId("close_reason")
        .setLabel("Reason for closing")
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder("e.g. Issue resolved, No response from user...")
        .setRequired(true)
        .setMaxLength(500);

    modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));

    await interaction.showModal(modal);
}

// ──────────────────────────────────────────
// Close ticket (modal submit)
// ──────────────────────────────────────────
async function closeTicket(interaction, reason) {

    await interaction.deferReply({ ephemeral: false });

    const ticket = await Ticket.findOne({
        guildId: interaction.guild.id,
        channelId: interaction.channel.id,
        status: "open",
    });

    if (!ticket) {
        return interaction.editReply({ content: "❌ This is not an open ticket channel." });
    }

    const config = await TicketConfig.findOne({ guildId: interaction.guild.id });

    // DM transcript to the ticket creator
    const creator = await interaction.client.users.fetch(ticket.creatorId).catch(() => null);
    if (creator) {
        const dmAttachment = await generateTranscript(interaction.channel);
        const dmEmbed = new EmbedBuilder()
            .setColor(theme.COLORS.ERROR)
            .setTitle("🔒 Your ticket has been closed")
            .addFields(
                { name: "Ticket", value: interaction.channel.name, inline: true },
                { name: "Closed By", value: interaction.user.tag, inline: true },
                { name: "Reason", value: reason, inline: false },
            )
            .setFooter({ text: "Transcript attached below." })
            .setTimestamp();

        await creator.send({ embeds: [dmEmbed], files: [dmAttachment] }).catch(() => {});
    }

    // Send transcript to the dedicated transcript channel (if configured)
    if (config?.transcriptChannelId) {
        const transcriptChannel = interaction.guild.channels.cache.get(config.transcriptChannelId);
        if (transcriptChannel) {
            const transcriptAttachment = await generateTranscript(interaction.channel);
            const transcriptEmbed = new EmbedBuilder()
                .setColor(theme.COLORS.INFO)
                .setTitle("📄 Ticket Transcript")
                .addFields(
                    { name: "Ticket", value: interaction.channel.name, inline: true },
                    { name: "Opened By", value: `<@${ticket.creatorId}>`, inline: true },
                    { name: "Closed By", value: `${interaction.user}`, inline: true },
                    { name: "Reason", value: reason, inline: false },
                )
                .setTimestamp()
                .setFooter({ text: theme.FOOTER.text });

            await transcriptChannel.send({ embeds: [transcriptEmbed], files: [transcriptAttachment] }).catch(() => {});
        }
    }

    // Send close summary to logs channel (transcript attached only if no dedicated channel exists)
    if (config?.logsChannelId) {
        const logsChannel = interaction.guild.channels.cache.get(config.logsChannelId);
        if (logsChannel) {
            const logEmbed = new EmbedBuilder()
                .setColor(theme.COLORS.ERROR)
                .setTitle("🔒 Ticket Closed")
                .addFields(
                    { name: "Ticket", value: interaction.channel.name, inline: true },
                    { name: "Opened By", value: `<@${ticket.creatorId}>`, inline: true },
                    { name: "Closed By", value: `${interaction.user}`, inline: true },
                    { name: "Category", value: ticket.category, inline: true },
                    { name: "Claimed By", value: ticket.claimedBy ? `<@${ticket.claimedBy}>` : "Unclaimed", inline: true },
                    { name: "Reason", value: reason, inline: false },
                )
                .setTimestamp()
                .setFooter({ text: theme.FOOTER.text });

            if (!config.transcriptChannelId) {
                const logAttachment = await generateTranscript(interaction.channel);
                await logsChannel.send({ embeds: [logEmbed], files: [logAttachment] });
            } else {
                await logsChannel.send({ embeds: [logEmbed] });
            }
        }
    }

    ticket.status = "closed";
    ticket.closeReason = reason;
    await ticket.save();

    await interaction.editReply({
        embeds: [new EmbedBuilder()
            .setColor(theme.COLORS.ERROR)
            .setTitle("🔒 Ticket Closing")
            .addFields(
                { name: "Closed By", value: interaction.user.tag, inline: true },
                { name: "Reason", value: reason, inline: false },
            )
            .setDescription("This channel will be deleted in 5 seconds. Transcript sent to logs & DM'd to the ticket creator.")
            .setTimestamp()],
    });

    setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
}

// ──────────────────────────────────────────
// Claim / Unclaim
// ──────────────────────────────────────────
async function claimTicket(interaction) {

    const ticket = await Ticket.findOne({
        guildId: interaction.guild.id,
        channelId: interaction.channel.id,
        status: "open",
    });

    if (!ticket) {
        return interaction.reply({ content: "❌ This is not an open ticket.", ephemeral: true });
    }

    if (ticket.claimedBy) {
        return interaction.reply({
            content: `❌ Ticket is already claimed by <@${ticket.claimedBy}>.`,
            ephemeral: true,
        });
    }

    ticket.claimedBy = interaction.user.id;
    await ticket.save();

    await interaction.message.edit({ components: [ticketControlRow(true)] }).catch(() => {});

    const embed = new EmbedBuilder()
        .setColor(theme.COLORS.SUCCESS)
        .setDescription(`🙋 ${interaction.user} has claimed this ticket and will be assisting you.`)
        .setTimestamp();

    await interaction.reply({ embeds: [embed] });
}

async function unclaimTicket(interaction) {

    const ticket = await Ticket.findOne({
        guildId: interaction.guild.id,
        channelId: interaction.channel.id,
        status: "open",
    });

    if (!ticket) {
        return interaction.reply({ content: "❌ This is not an open ticket.", ephemeral: true });
    }

    if (!ticket.claimedBy) {
        return interaction.reply({ content: "❌ This ticket isn't claimed by anyone.", ephemeral: true });
    }

    if (ticket.claimedBy !== interaction.user.id) {
        return interaction.reply({
            content: `❌ Only <@${ticket.claimedBy}> (who claimed this) can unclaim it.`,
            ephemeral: true,
        });
    }

    ticket.claimedBy = null;
    await ticket.save();

    await interaction.message.edit({ components: [ticketControlRow(false)] }).catch(() => {});

    const embed = new EmbedBuilder()
        .setColor(theme.COLORS.WARNING)
        .setDescription(`↩️ ${interaction.user} has unclaimed this ticket. It's now available for other staff.`)
        .setTimestamp();

    await interaction.reply({ embeds: [embed] });
}

// ──────────────────────────────────────────
// Manual transcript (without closing)
// ──────────────────────────────────────────
async function sendTranscript(interaction) {

    const ticket = await Ticket.findOne({
        guildId: interaction.guild.id,
        channelId: interaction.channel.id,
    });

    if (!ticket) {
        return interaction.reply({ content: "❌ This is not a ticket channel.", ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    const attachment = await generateTranscript(interaction.channel);

    await interaction.editReply({
        content: "📄 Here is the current transcript:",
        files: [attachment],
    });
}

module.exports = {
    openTicket,
    promptCloseTicket,
    closeTicket,
    claimTicket,
    unclaimTicket,
    sendTranscript,
    ticketControlRow,
};
