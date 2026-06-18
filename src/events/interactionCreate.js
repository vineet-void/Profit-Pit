const componentHandler = require("../handlers/componentHandler");

module.exports = {

    name: "interactionCreate",

    async execute(interaction) {

        // Slash Commands

        if (interaction.isChatInputCommand()) {

            const command =
                interaction.client.commands.get(
                    interaction.commandName
                );

            if (!command) return;

            try {

                await command.execute(interaction);

            } catch (error) {

                console.error(error);

                if (
                    interaction.replied ||
                    interaction.deferred
                ) {

                    await interaction.followUp({

                        content:
                            "❌ An error occurred.",

                        ephemeral: true,

                    });

                } else {

                    await interaction.reply({

                        content:
                            "❌ An error occurred.",

                        ephemeral: true,

                    });

                }

            }

            return;

        }

        // Components

        await componentHandler(interaction);

    },

};