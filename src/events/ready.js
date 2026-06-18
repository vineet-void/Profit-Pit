const { Events, ActivityType } = require("discord.js");

module.exports = {
    name: Events.ClientReady,
    once: true,

    async execute(client) {

        console.log(`✅ Logged in as ${client.user.tag}`);

        const animes = [

            "Naruto",
            "Naruto Shippuden",
            "One Piece",
            "Bleach",
            "Attack on Titan",
            "Jujutsu Kaisen",
            "Demon Slayer",
            "Solo Leveling",
            "Death Note",
            "Chainsaw Man",
            "Dragon Ball Z",
            "Dragon Ball Super",
            "Blue Lock",
            "Black Clover",
            "Tokyo Revengers",
            "Vinland Saga",
            "Kaiju No. 8",
            "Fire Force",
            "My Hero Academia",
            "Hunter x Hunter",
            "Code Geass",
            "Spy x Family",
            "Tokyo Ghoul",
            "Haikyuu!!",
            "Overlord",
            "Re:ZERO",
            "Steins;Gate",
            "Mob Psycho 100",
            "One Punch Man",
            "The Eminence in Shadow",
            "Classroom of the Elite",
            "Darling in the FRANXX",
            "Your Name",
            "Weathering With You",
            "Sword Art Online",
            "No Game No Life",
            "Dr. Stone",
            "Blue Exorcist",
            "Hell's Paradise",
            "JoJo's Bizarre Adventure",
            "Akame ga Kill!",
            "Fairy Tail",
            "Frieren",
            "The Apothecary Diaries",
            "86 EIGHTY-SIX",
            "Wind Breaker",
            "Shangri-La Frontier",
            "Mashle",
            "The Rising of the Shield Hero",
            "The Misfit of Demon King Academy",

        ];

        const games = [

            "Minecraft",
            "Valorant",
            "Counter-Strike 2",
            "GTA V",
            "Fortnite",
            "Roblox",
            "Elden Ring",
            "Red Dead Redemption 2",
            "Cyberpunk 2077",
            "League of Legends",
            "Marvel Rivals",
            "Call of Duty",

        ];

        function updatePresence() {

            const anime =
                animes[
                    Math.floor(
                        Math.random() * animes.length
                    )
                ];

            const game =
                games[
                    Math.floor(
                        Math.random() * games.length
                    )
                ];

            const activities = [

                {
                    status: "online",
                    type: ActivityType.Watching,
                    name: "Watching Vineet code 👀",
                },

                {
                    status: "online",
                    type: ActivityType.Watching,
                    name: anime,
                },

                {
                    status: "online",
                    type: ActivityType.Streaming,
                    name: anime,
                    url: "https://www.twitch.tv/profitpit",
                },

                {
                    status: "online",
                    type: ActivityType.Playing,
                    name: game,
                },

                {
                    status: "online",
                    type: ActivityType.Playing,
                    name: "Playing with Vineet",
                },

                {
                    status: "online",
                    type: ActivityType.Watching,
                    name: "Watching the server",
                },

                {
                    status: "idle",
                    type: ActivityType.Competing,
                    name: "Building new features",
                },

                {
                    status: "online",
                    type: ActivityType.Listening,
                    name: "Listening your feedback",
                },

            ];

            const random =
                activities[
                    Math.floor(
                        Math.random() * activities.length
                    )
                ];

            client.user.setPresence({

                status: random.status,

                activities: [

                    {

                        name: random.name,

                        type: random.type,

                        url: random.url,

                    },

                ],

            });

            console.log(
                `🔄 Presence updated: ${random.name}`
            );

        }

        // Set immediately
        updatePresence();

        // Change every 3 seconds
        setInterval(updatePresence, 3 * 1000);

        // For testing, use this instead:
        // setInterval(updatePresence, 3000);

    },

};