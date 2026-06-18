const {
  SlashCommandBuilder,
  EmbedBuilder,
} = require("discord.js");

const Vouch = require("../../models/Vouch");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("vouch")
    .setDescription("Give a vouch to a user.")

    .addUserOption(option =>
      option
        .setName("user")
        .setDescription("User to vouch")
        .setRequired(true)
    )

    .addStringOption(option =>
      option
        .setName("message")
        .setDescription("Your review")
        .setRequired(true)
    )

    .addAttachmentOption(option =>
    option
        .setName("image")
        .setDescription("Attach proof image")
        .setRequired(false)
)

    .addBooleanOption(option =>
      option
        .setName("anonymous")
        .setDescription("Hide your identity")
        .setRequired(false)
    ),

  async execute(interaction) {

    const receiver =
      interaction.options.getUser("user");

    const message =
      interaction.options.getString("message");

    const attachment =
    interaction.options.getAttachment("image");

const imageUrl = attachment?.url ?? null;

    const anonymous =
      interaction.options.getBoolean("anonymous") ??
      false;

    if (receiver.id === interaction.user.id) {
      return interaction.reply({
        content: "❌ You cannot vouch yourself.",
        ephemeral: true,
      });
    }

    const vouch = await Vouch.create({
      guildId: interaction.guild.id,
      giverId: interaction.user.id,
      receiverId: receiver.id,
      message,
      imageUrl,
      anonymous,
    });

    const embed = new EmbedBuilder()
      .setTitle("⭐ New Vouch")
      .addFields(
        {
          name: "Receiver",
          value: `<@${receiver.id}>`,
          inline: true,
        },
        {
          name: "Given By",
          value: anonymous
            ? "Anonymous"
            : `<@${interaction.user.id}>`,
          inline: true,
        },
        {
          name: "Review",
          value: message,
        }
      )
      .setTimestamp();

    if (imageUrl) {
      embed.setImage(imageUrl);
    }

    await interaction.reply({
      embeds: [embed],
    });
  },
};