const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const ms = require("ms");

const Timer = require("../../models/Timer");
const { scheduleTimer } = require("../../managers/timerManager");
const { progressBar, formatDuration } = require("../../utils/countdown");

const createEmbed = require("../../utils/embed");
const theme = require("../../config/theme");
const EMOJIS = require("../../config/emojis");

module.exports = {
    category: "timer",
    data: new SlashCommandBuilder()
        .setName("timer")
        .setDescription("Create a reminder timer")
        .addStringOption(option =>
            option.setName("duration")
                .setDescription("Example: 10s, 5m, 2h, 1d")
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName("message")
                .setDescription("Reminder message")
                .setRequired(false)
        )
        .addBooleanOption(option =>
            option.setName("live")
                .setDescription("Show a live countdown that updates in real time (default: true)")
                .setRequired(false)
        ),

    async execute(interaction) {

        const duration = interaction.options.getString("duration");
        const reminder = interaction.options.getString("message") || "Time's up!";
        const live = interaction.options.getBoolean("live") ?? true;

        const milliseconds = ms(duration);

        if (!milliseconds) {
            return interaction.reply({
                content: `${EMOJIS.ERROR} Invalid duration.\nExample: \`10s\`, \`5m\`, \`2h\`, \`1d\``,
                ephemeral: true,
            });
        }

        const endTime = new Date(Date.now() + milliseconds);

        if (!live) {
            const timer = await Timer.create({
                userId: interaction.user.id,
                guildId: interaction.guild.id,
                channelId: interaction.channel.id,
                message: reminder,
                endTime,
                live: false,
            });

            scheduleTimer(interaction.client, timer);

            const embed = createEmbed()
                .setTitle(`${EMOJIS.TIMER} Timer Created`)
                .setDescription("Your reminder has been successfully scheduled.")
                .addFields(
                    { name: "⏱️ Duration", value: `\`${duration}\``, inline: true },
                    { name: "💬 Reminder", value: reminder, inline: false },
                );

            return interaction.reply({ embeds: [embed] });
        }

        // ── Live countdown mode ──
        const initialEmbed = new EmbedBuilder()
            .setColor(theme.COLORS.PRIMARY)
            .setTitle("⏳ Timer Running")
            .setDescription([
                `**${formatDuration(milliseconds)}** remaining`,
                "",
                progressBar(100),
                "",
                `💬 ${reminder}`,
            ].join("\n"))
            .setFooter({ text: theme.FOOTER.text })
            .setTimestamp();

        const sent = await interaction.reply({ embeds: [initialEmbed], fetchReply: true });

        const timer = await Timer.create({
            userId: interaction.user.id,
            guildId: interaction.guild.id,
            channelId: interaction.channel.id,
            messageId: sent.id,
            message: reminder,
            endTime,
            live: true,
        });

        scheduleTimer(interaction.client, timer);
    },
};
