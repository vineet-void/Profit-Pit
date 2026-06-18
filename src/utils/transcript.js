const { AttachmentBuilder } = require("discord.js");

/**
 * Generates a simple, plain HTML transcript of a ticket channel.
 */
async function generateTranscript(channel) {
    const messages = await fetchAllMessages(channel);

    let html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Transcript - #${channel.name}</title>
<style>
  body { font-family: Arial, sans-serif; padding: 20px; color: #111; }
  h2 { margin-bottom: 4px; }
  .meta { color: #555; margin-bottom: 16px; }
  .message { margin-bottom: 12px; }
  .author { font-weight: bold; }
  .timestamp { color: #777; font-size: 12px; margin-left: 6px; }
  .content { margin-top: 2px; white-space: pre-wrap; }
  .embed { border-left: 3px solid #888; padding-left: 8px; margin-top: 4px; }
  hr { border: none; border-top: 1px solid #ccc; margin: 16px 0; }
</style>
</head>
<body>
<h2>Transcript - #${channel.name}</h2>
<p class="meta">Generated at ${new Date().toUTCString()}</p>
<hr>`;

    for (const msg of messages) {
        const time = msg.createdAt.toUTCString();
        html += `<div class="message">
  <span class="author">${escapeHtml(msg.author.tag)}</span><span class="timestamp">${time}</span>
  <div class="content">${escapeHtml(msg.content || "")}</div>`;

        for (const embed of msg.embeds) {
            html += `<div class="embed">`;
            if (embed.title) html += `<strong>${escapeHtml(embed.title)}</strong><br>`;
            if (embed.description) html += `<p>${escapeHtml(embed.description)}</p>`;
            html += `</div>`;
        }

        html += `</div>`;
    }

    html += `</body></html>`;

    return new AttachmentBuilder(
        Buffer.from(html, "utf-8"),
        { name: `transcript-${channel.name}.html` }
    );
}

async function fetchAllMessages(channel) {
    const messages = [];
    let lastId = null;

    while (true) {
        const options = { limit: 100 };
        if (lastId) options.before = lastId;

        const batch = await channel.messages.fetch(options);
        if (batch.size === 0) break;

        messages.push(...batch.values());
        lastId = batch.last().id;

        if (batch.size < 100) break;
    }

    return messages.reverse();
}

function escapeHtml(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

module.exports = { generateTranscript };
