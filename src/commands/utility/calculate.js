const { SlashCommandBuilder } = require("discord.js");

const { evaluate } = require("mathjs");

const createEmbed = require("../../utils/embed");
const EMOJIS = require("../../config/emojis");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("calculate")
        .setDescription("Calculate a mathematical expression")

        .addStringOption(option =>
            option
                .setName("expression")
                .setDescription("Example: (5+10)*2")
                .setRequired(true)
        ),

    async execute(interaction) {

        const expression =
            interaction.options.getString("expression");

        try {

            const result = evaluate(expression);

            const embed = createEmbed()

                .setTitle(
                    `${EMOJIS.CALCULATE} Calculator`
                )

                .setDescription(
                    "Calculation completed successfully."
                )

                .addFields(

                    {
                        name: "📝 Expression",
                        value: `\`${expression}\``,
                        inline: false,
                    },

                    {
                        name: "📊 Result",
                        value: `\`${result}\``,
                        inline: false,
                    }

                );

            await interaction.reply({

                embeds: [embed],

            });

        } catch {

            await interaction.reply({

                content:
                    `${EMOJIS.ERROR} Invalid mathematical expression.`,

                ephemeral: true,

            });

        }

    },

};