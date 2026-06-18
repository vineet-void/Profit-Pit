const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const AutoMod = require("../models/AutoMod");
const Infraction = require("../models/Infraction");
const theme = require("../config/theme");

// Spam tracking: Map<guildId, Map<userId, { timestamps: [] }>>
const spamTracker = new Map();

async function handleAutoMod(message) {
    if (!message.guild || message.author.bot) return;

    const config = await AutoMod.findOne({ guildId: message.guild.id });
    if (!config?.enabled) return;

    // Exempt channels
    if (config.exemptChannels.includes(message.channel.id)) return;

    // Exempt roles
    const memberRoles = message.member?.roles?.cache;
    if (memberRoles && config.exemptRoles.some(r => memberRoles.has(r))) return;

    // Admins & moderators are exempt
    if (message.member?.permissions?.has(PermissionFlagsBits.Administrator)) return;

    const results = [];

    // ── Anti-Spam ──────────────────────────────────
    if (config.antiSpam.enabled) {
        const result = checkSpam(message, config.antiSpam);
        if (result) results.push(result);
    }

    // ── Anti-Links ─────────────────────────────────
    if (config.antiLinks.enabled) {
        const result = checkLinks(message, config.antiLinks);
        if (result) results.push(result);
    }

    // ── Anti-Caps ──────────────────────────────────
    if (config.antiCaps.enabled) {
        const result = checkCaps(message, config.antiCaps);
        if (result) results.push(result);
    }

    // ── Banned Words ───────────────────────────────
    if (config.bannedWords.enabled && config.bannedWords.words.length) {
        const result = checkBannedWords(message, config.bannedWords);
        if (result) results.push(result);
    }

    // ── Anti-Mentions ──────────────────────────────
    if (config.antiMentions.enabled) {
        const result = checkMentions(message, config.antiMentions);
        if (result) results.push(result);
    }

    if (!results.length) return;

    // Take the most severe action
    const SEVERITY = ["delete", "warn", "mute", "kick", "ban"];
    results.sort((a, b) => SEVERITY.indexOf(b.action) - SEVERITY.indexOf(a.action));
    const top = results[0];

    await takeAction(message, top, config);
}

// ── Check helpers ──────────────────────────────────

function checkSpam(message, cfg) {
    const guildMap = spamTracker.get(message.guild.id) || new Map();
    spamTracker.set(message.guild.id, guildMap);

    const userEntry = guildMap.get(message.author.id) || { timestamps: [] };
    const now = Date.now();
    userEntry.timestamps = userEntry.timestamps.filter(t => now - t < cfg.interval);
    userEntry.timestamps.push(now);
    guildMap.set(message.author.id, userEntry);

    if (userEntry.timestamps.length >= cfg.maxMessages) {
        userEntry.timestamps = [];
        return { reason: `Spam (${cfg.maxMessages}+ messages in ${cfg.interval / 1000}s)`, action: cfg.action };
    }
    return null;
}

function checkLinks(message, cfg) {
    const urlRegex = /https?:\/\/[^\s]+|discord\.gg\/[^\s]+/gi;
    const matches = message.content.match(urlRegex);
    if (!matches) return null;

    const allowed = cfg.whitelist || [];
    const blocked = matches.filter(url => !allowed.some(domain => url.includes(domain)));
    if (blocked.length) return { reason: "Unapproved link", action: cfg.action };
    return null;
}

function checkCaps(message, cfg) {
    const text = message.content;
    if (text.length < (cfg.minLength || 10)) return null;

    const letters = text.replace(/[^a-zA-Z]/g, "");
    if (!letters.length) return null;

    const capsCount = (text.match(/[A-Z]/g) || []).length;
    const pct = (capsCount / letters.length) * 100;

    if (pct >= cfg.threshold) return { reason: `Excessive caps (${Math.round(pct)}%)`, action: cfg.action };
    return null;
}

function checkBannedWords(message, cfg) {
    const content = message.content.toLowerCase();
    const found = cfg.words.find(w => content.includes(w));
    if (found) return { reason: `Banned word used`, action: cfg.action };
    return null;
}

function checkMentions(message, cfg) {
    const total = message.mentions.users.size + message.mentions.roles.size;
    if (total >= cfg.maxMentions) return { reason: `Mass mentions (${total})`, action: cfg.action };
    return null;
}

// ── Action executor ────────────────────────────────

async function takeAction(message, { reason, action }, config) {
    // Always delete the offending message
    await message.delete().catch(() => {});

    const member = message.member;
    const user = message.author;
    const guild = message.guild;

    // DM the user
    const dmEmbed = new EmbedBuilder()
        .setColor(theme.COLORS.WARNING)
        .setTitle(`🛡️ AutoMod — ${guild.name}`)
        .addFields(
            { name: "Reason", value: reason },
            { name: "Action", value: action.toUpperCase() },
        )
        .setTimestamp();

    await user.send({ embeds: [dmEmbed] }).catch(() => {});

    if (action === "warn") {
        await Infraction.create({
            guildId: guild.id,
            userId: user.id,
            moderatorId: guild.members.me.id,
            type: "warn",
            reason: `[AutoMod] ${reason}`,
        });
    } else if (action === "mute" && member?.moderatable) {
        await member.timeout(10 * 60 * 1000, `[AutoMod] ${reason}`).catch(() => {});
        await Infraction.create({
            guildId: guild.id,
            userId: user.id,
            moderatorId: guild.members.me.id,
            type: "mute",
            reason: `[AutoMod] ${reason}`,
            duration: 10 * 60 * 1000,
        });
    } else if (action === "kick" && member?.kickable) {
        await member.kick(`[AutoMod] ${reason}`).catch(() => {});
        await Infraction.create({
            guildId: guild.id,
            userId: user.id,
            moderatorId: guild.members.me.id,
            type: "kick",
            reason: `[AutoMod] ${reason}`,
        });
    } else if (action === "ban" && member?.bannable) {
        await guild.members.ban(user.id, { reason: `[AutoMod] ${reason}`, deleteMessageDays: 1 }).catch(() => {});
        await Infraction.create({
            guildId: guild.id,
            userId: user.id,
            moderatorId: guild.members.me.id,
            type: "ban",
            reason: `[AutoMod] ${reason}`,
        });
    }

    // Send log
    if (config.logChannelId) {
        const logChannel = guild.channels.cache.get(config.logChannelId);
        if (logChannel) {
            const logEmbed = new EmbedBuilder()
                .setColor(theme.COLORS.WARNING)
                .setTitle("🛡️ AutoMod Action")
                .addFields(
                    { name: "User", value: `${user.tag} (${user.id})`, inline: true },
                    { name: "Channel", value: `<#${message.channel.id}>`, inline: true },
                    { name: "Action", value: action.toUpperCase(), inline: true },
                    { name: "Reason", value: reason },
                    { name: "Message", value: message.content?.slice(0, 300) || "(empty)" },
                )
                .setThumbnail(user.displayAvatarURL())
                .setTimestamp()
                .setFooter({ text: theme.FOOTER.text });

            await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
        }
    }

    // Warn in channel briefly
    const warnMsg = await message.channel.send({
        embeds: [new EmbedBuilder()
            .setColor(theme.COLORS.WARNING)
            .setDescription(`🛡️ ${user} — **${reason}** (Action: \`${action.toUpperCase()}\`)`)]
    }).catch(() => {});

    if (warnMsg) setTimeout(() => warnMsg.delete().catch(() => {}), 5000);
}

module.exports = { handleAutoMod };
