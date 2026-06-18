/**
 * Builds a visual progress bar string.
 * @param {number} percent 0-100
 * @param {number} length number of segments
 */
function progressBar(percent, length = 20) {
    const filled = Math.round((percent / 100) * length);
    const empty = length - filled;
    return "🟪".repeat(filled) + "⬜".repeat(empty);
}

/**
 * Formats milliseconds into a human readable Hh Mm Ss string.
 */
function formatDuration(msLeft) {
    if (msLeft <= 0) return "0s";

    const totalSeconds = Math.floor(msLeft / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const parts = [];
    if (days) parts.push(`${days}d`);
    if (hours) parts.push(`${hours}h`);
    if (minutes) parts.push(`${minutes}m`);
    if (seconds || parts.length === 0) parts.push(`${seconds}s`);

    return parts.join(" ");
}

module.exports = { progressBar, formatDuration };
