require("dotenv").config();

const { startTimerManager } = require("./managers/timerManager");
const connectDatabase = require("./database/connect");
const { Client, Collection, GatewayIntentBits, Partials } = require("discord.js");
const commandHandler = require("./handlers/commandHandler");
const eventHandler = require("./handlers/eventHandler");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildInvites,
        GatewayIntentBits.GuildModeration,
    ],
    partials: [
        Partials.Channel,
        Partials.Message,
        Partials.User,
        Partials.GuildMember,
    ],
});

client.commands = new Collection();

commandHandler(client);
eventHandler(client);
connectDatabase();

client.login(process.env.TOKEN);
