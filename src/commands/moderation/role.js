const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const theme = require("../../config/theme");

module.exports = {
    category: "moderation",
    data: new SlashCommandBuilder()
        .setName("role")
        .setDescription("Add or remove a role from a member")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        .addUserOption(o => o.setName("user").setDescription("The member to update").setRequired(true))
        .addRoleOption(o => o.setName("role").setDescription("The role to add/remove").setRequired(true))
        .addStringOption(o => o.setName("action").setDescription("add or remove (default: add)").setRequired(false)
            .addChoices({ name: "add", value: "add" }, { name: "remove", value: "remove" })),

    async execute(interaction) {
        await interaction.deferReply();

        const member = interaction.options.getMember("user");
        const role = interaction.options.getRole("role");
        const action = interaction.options.getString("action") || "add";

        if (!member) {
            return interaction.editReply({ content: "❌ Could not find that member in this server." });
        }

        // Permission sanity checks
        if (role.managed) {
            return interaction.editReply({ content: "❌ That role is managed by an integration/bot and can't be assigned manually." });
        }

        if (role.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.editReply({ content: "❌ I can't manage that role — it's higher than or equal to my own highest role. Move my role above it in Server Settings." });
        }

        if (role.position >= interaction.member.roles.highest.position && interaction.guild.ownerId !== interaction.user.id) {
            return interaction.editReply({ content: "❌ You can't assign a role equal to or higher than your own highest role." });
        }

        const hasRole = member.roles.cache.has(role.id);

        if (action === "add") {
            if (hasRole) {
                return interaction.editReply({ content: `❌ ${member.user.tag} already has ${role}.` });
            }
            await member.roles.add(role);
        } else {
            if (!hasRole) {
                return interaction.editReply({ content: `❌ ${member.user.tag} doesn't have ${role}.` });
            }
            await member.roles.remove(role);
        }

        const embed = new EmbedBuilder()
            .setColor(action === "add" ? theme.COLORS.SUCCESS : theme.COLORS.WARNING)
            .setTitle(action === "add" ? "✅ Role Added" : "🗑️ Role Removed")
            .setDescription(`${role} has been ${action === "add" ? "added to" : "removed from"} ${member}.`)
            .addFields(
                { name: "Member", value: `${member.user.tag}`, inline: true },
                { name: "Moderator", value: interaction.user.tag, inline: true },
            )
            .setThumbnail(member.user.displayAvatarURL())
            .setTimestamp()
            .setFooter({ text: theme.FOOTER.text });

        await interaction.editReply({ embeds: [embed] });
    },
};
