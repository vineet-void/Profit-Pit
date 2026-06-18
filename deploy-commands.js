require("dotenv").config();

const fs = require("fs");
const path = require("path");

const {
    REST,
    Routes
} = require("discord.js");

const commands = [];

const commandsPath = path.join(__dirname, "src", "commands");

const commandFolders = fs
    .readdirSync(commandsPath)
    .filter(folder =>
        fs.statSync(path.join(commandsPath, folder)).isDirectory()
    );

for (const folder of commandFolders) {

    const commandFiles = fs
        .readdirSync(
            path.join(__dirname, "src", "commands", folder)
        )
        .filter(file => file.endsWith(".js"));

    for (const file of commandFiles) {

        const command = require(
            path.join(
                __dirname,
                "src",
                "commands",
                folder,
                file
            )
        );

        if (!command.data) {
    console.log(`❌ ${file} has no 'data' export`);
    continue;
}

console.log(`Registering: ${command.data.name}`);
commands.push(command.data.toJSON());

    }

}

const rest = new REST({
    version: "10"
}).setToken(process.env.TOKEN);

(async () => {

    try {

        console.log("Registering slash commands...");

        await rest.put(
    Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
    ),
    {
        body: commands,
    }
);

        console.log("✅ Slash commands registered.");

    } catch (error) {

        console.error(error);

    }

})();