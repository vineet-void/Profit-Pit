const fs = require("fs");
const path = require("path");

module.exports = (client) => {

    const commandsPath = path.join(__dirname, "..", "commands");

    const commandFolders = fs
        .readdirSync(commandsPath)
        .filter(folder =>
            fs.statSync(path.join(commandsPath, folder)).isDirectory()
        );

    for (const folder of commandFolders) {

        const commandFiles = fs
            .readdirSync(path.join(commandsPath, folder))
            .filter(file => file.endsWith(".js"));

        for (const file of commandFiles) {

            const command = require(
                path.join(commandsPath, folder, file)
            );

            client.commands.set(command.data.name, {
    ...command,
    category: folder,
});

            console.log(`✅ Loaded command: ${command.data.name}`);
        }
    }

};