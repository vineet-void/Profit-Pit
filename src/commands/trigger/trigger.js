const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
} = require("discord.js");

const Trigger = require("../../models/Trigger");
const Config = require("../../models/Config");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("trigger")
    .setDescription("Manage custom triggers")
    .setDefaultMemberPermissions(
      PermissionFlagsBits.Administrator
    )

    // CREATE
    .addSubcommand(subcommand =>
      subcommand
        .setName("create")
        .setDescription("Create a new trigger")
        .addStringOption(option =>
          option
            .setName("name")
            .setDescription("Trigger name")
            .setRequired(true)
        )
        .addStringOption(option =>
          option
            .setName("message")
            .setDescription("Trigger message")
            .setRequired(true)
        )
        .addAttachmentOption(option =>
          option
            .setName("image")
            .setDescription("Optional image")
            .setRequired(false)
        )
        .addStringOption(option =>
          option
            .setName("image_url")
            .setDescription("Optional image URL")
            .setRequired(false)
        )
        .addStringOption(option =>
          option
            .setName("color")
            .setDescription("Embed color (example: #5865F2)")
            .setRequired(false)
        )
        .addStringOption(option =>
          option
            .setName("footer")
            .setDescription("Embed footer")
            .setRequired(false)
        )
    )

    // LIST
    .addSubcommand(subcommand =>
      subcommand
        .setName("list")
        .setDescription("List all triggers")
    )

    // DELETE
    .addSubcommand(subcommand =>
    subcommand
        .setName("delete")
        .setDescription("Delete a trigger")
        .addStringOption(option =>
            option
                .setName("name")
                .setDescription("Trigger name")
                .setRequired(true)
        )
),

  async execute(interaction) {

    const subcommand =
      interaction.options.getSubcommand();

    // ---------------- CREATE ----------------

    if (subcommand === "create") {

      const name = interaction.options
        .getString("name")
        .toLowerCase();

      const message =
        interaction.options.getString("message");

      const attachment =
        interaction.options.getAttachment("image");

      const imageUrl =
        interaction.options.getString("image_url");

      const color =
        interaction.options.getString("color") ||
        "#5865F2";

      const footer =
        interaction.options.getString("footer") ||
        "";

      const image =
        attachment?.url || imageUrl || null;

      const exists = await Trigger.findOne({
        guildId: interaction.guild.id,
        name,
      });

      if (exists) {

        return interaction.reply({
          content:
            "❌ A trigger with this name already exists.",
          ephemeral: true,
        });

      }

      await Trigger.create({

        guildId: interaction.guild.id,

        name,

        content: {

          text: message,

          image,

          color,

          footer,

          thumbnail: null,

        },

        createdBy: interaction.user.id,

      });

      const config =
        await Config.findOne({
          guildId: interaction.guild.id,
        });

      const prefix =
        config?.prefix || "*";

      const embed =
        new EmbedBuilder()

          .setTitle("✅ Trigger Created")

          .setColor(color)

          .addFields(

            {
              name: "Name",
              value: `\`${name}\``,
            },

            {
              name: "Usage",
              value: `\`${prefix}${name}\``,
            }

          );

      if (image)
        embed.setImage(image);

      if (footer)
        embed.setFooter({
          text: footer,
        });

      return interaction.reply({
        embeds: [embed],
      });

    }

    // ---------------- LIST ----------------

    if (subcommand === "list") {

      const triggers =
        await Trigger.find({
          guildId: interaction.guild.id,
        }).sort({
          name: 1,
        });

      if (!triggers.length) {

        return interaction.reply({

          content:
            "❌ No triggers found.",

          ephemeral: true,

        });

      }

      const config =
        await Config.findOne({
          guildId: interaction.guild.id,
        });

      const prefix =
        config?.prefix || "*";

      const description =
        triggers
          .map(
            trigger =>
              `• \`${prefix}${trigger.name}\``
          )
          .join("\n");

      return interaction.reply({

        embeds: [

          new EmbedBuilder()

            .setTitle("📋 Server Triggers")

            .setDescription(description)

            .setColor("#5865F2")

            .setFooter({

              text:
                `${triggers.length} trigger(s)`,

            }),

        ],

      });

    }

    // ---------------- DELETE ----------------

    if (subcommand === "delete") {

    const name = interaction.options
        .getString("name")
        .toLowerCase();

    const deleted = await Trigger.findOneAndDelete({

        guildId: interaction.guild.id,

        name,

    });

    if (!deleted) {

        return interaction.reply({

            content: "❌ Trigger not found.",

            ephemeral: true,

        });

    }

    return interaction.reply({

        embeds: [

            new EmbedBuilder()

                .setTitle("🗑️ Trigger Deleted")

                .setDescription(
                    `Successfully deleted \`${name}\`.`
                )

                .setColor("Red"),

        ],

    });

}

  },

};