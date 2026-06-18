const { EmbedBuilder } = require("discord.js");
const Timer = require("../models/Timer");
const theme = require("../config/theme");
const { progressBar, formatDuration } = require("../utils/countdown");

// Tracks active live-countdown intervals: Map<timerId, intervalHandle>
const liveIntervals = new Map();

function scheduleTimer(client, timer) {
    const delay = new Date(timer.endTime).getTime() - Date.now();

    if (delay <= 0) {
        fireTimer(client, timer);
        return;
    }

    // Start live countdown message if requested and within reasonable bounds
    if (timer.live && timer.messageId && timer.channelId) {
        startLiveCountdown(client, timer);
    }

    setTimeout(() => {
        fireTimer(client, timer);
    }, delay);
}

function startLiveCountdown(client, timer) {
    const totalDuration = new Date(timer.endTime).getTime() - new Date(timer.createdAt).getTime();

    // Update every 5 seconds (avoids rate limits), or every 1s if duration < 30s
    const tickRate = totalDuration < 30000 ? 1000 : 5000;

    const interval = setInterval(async () => {
        try {
            const msLeft = new Date(timer.endTime).getTime() - Date.now();

            if (msLeft <= 0) {
                clearInterval(interval);
                liveIntervals.delete(String(timer._id));
                return;
            }

            const percentLeft = Math.max(0, Math.min(100, (msLeft / totalDuration) * 100));

            const channel = await client.channels.fetch(timer.channelId).catch(() => null);
            if (!channel) { clearInterval(interval); return; }

            const message = await channel.messages.fetch(timer.messageId).catch(() => null);
            if (!message) { clearInterval(interval); return; }

            const embed = new EmbedBuilder()
                .setColor(theme.COLORS.PRIMARY)
                .setTitle("⏳ Timer Running")
                .setDescription([
                    `**${formatDuration(msLeft)}** remaining`,
                    "",
                    progressBar(percentLeft),
                    "",
                    `💬 ${timer.message}`,
                ].join("\n"))
                .setFooter({ text: theme.FOOTER.text })
                .setTimestamp();

            await message.edit({ embeds: [embed] }).catch(() => {});
        } catch (err) {
            clearInterval(interval);
            liveIntervals.delete(String(timer._id));
        }
    }, tickRate);

    liveIntervals.set(String(timer._id), interval);
}

async function fireTimer(client, timer) {
    // Stop any live countdown
    const interval = liveIntervals.get(String(timer._id));
    if (interval) {
        clearInterval(interval);
        liveIntervals.delete(String(timer._id));
    }

    try {
        const channel = await client.channels.fetch(timer.channelId);

        if (channel) {
            const finishedEmbed = new EmbedBuilder()
                .setColor(theme.COLORS.SUCCESS)
                .setTitle("⏰ Time's Up!")
                .setDescription(`💬 ${timer.message}`)
                .setFooter({ text: theme.FOOTER.text })
                .setTimestamp();

            // If this was a live countdown, edit the original message; else send new
            if (timer.live && timer.messageId) {
                const message = await channel.messages.fetch(timer.messageId).catch(() => null);
                if (message) {
                    await message.edit({ content: `<@${timer.userId}>`, embeds: [finishedEmbed] }).catch(() => {});
                } else {
                    await channel.send({ content: `<@${timer.userId}>`, embeds: [finishedEmbed] });
                }
            } else {
                await channel.send({ content: `<@${timer.userId}> ⏰ ${timer.message}` });
            }
        }
    } catch (err) {
        console.error(err);
    }

    await Timer.findByIdAndDelete(timer._id);
}

async function startTimerManager(client) {
    const timers = await Timer.find();
    console.log(`⏰ Loaded ${timers.length} timer(s).`);

    for (const timer of timers) {
        scheduleTimer(client, timer);
    }
}

module.exports = {
    startTimerManager,
    scheduleTimer,
};
