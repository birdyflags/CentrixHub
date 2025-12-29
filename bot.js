const { Client, GatewayIntentBits, SlashCommandBuilder, EmbedBuilder, REST, Routes } = require('discord.js');
const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

const commands = [
    new SlashCommandBuilder()
        .setName('publish')
        .setDescription('Publish or update a script for a game')
        .addStringOption(opt => opt.setName('game_name').setDescription('Game name').setRequired(true))
        .addStringOption(opt => opt.setName('game_id').setDescription('Roblox Game ID').setRequired(true))
        .addStringOption(opt => opt.setName('lua_script').setDescription('Direct Lua code or URL').setRequired(true))
        .addStringOption(opt => opt.setName('changes').setDescription('Changelog details (use | for new line)').setRequired(false))
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(process.env.BOT_TOKEN);

client.once('ready', async () => {
    console.log(`Bot logged in as ${client.user.tag}`);
    try {
        await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
        console.log('Slash commands registered.');
    } catch (error) {
        console.error(error);
    }
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'publish') {
        // Permissions Check
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: 'Only administrators can publish scripts.', ephemeral: true });
        }

        const name = interaction.options.getString('game_name');
        const gid = interaction.options.getString('game_id');
        const lua = interaction.options.getString('lua_script');
        const changes = interaction.options.getString('changes') || "";

        try {
            // 1. Update/Insert in Database
            await pool.query(
                'INSERT INTO scripts (game_id, game_name, lua_content) VALUES ($1, $2, $3) ON CONFLICT (game_id) DO UPDATE SET game_name = $2, lua_content = $3, updated_at = CURRENT_TIMESTAMP',
                [gid, name, lua]
            );

            await interaction.reply({ content: `✅ Script for **${name}** has been published!`, ephemeral: true });

            // 2. Post Changelog
            const guildIdResult = await pool.query("SELECT value FROM settings WHERE key = 'changelog_guild_id'");
            const guildId = guildIdResult.rows[0].value;
            const guild = client.guilds.cache.get(guildId);

            if (guild) {
                const channel = guild.channels.cache.find(c => c.name === 'change-logs' || c.name === 'changelogs');
                if (channel) {
                    const embed = new EmbedBuilder()
                        .setTitle('✨ Centrix Hub Updated!')
                        .setDescription(`**${name}** support has been updated/added.\n\n` +
                            changes.split('|').map(line => line.startsWith('-') ? line : `+ ${line}`).join('\n'))
                        .setColor(0x757EFF)
                        .setFooter({ text: 'Please re-execute our loader to get the fresh update!' })
                        .setTimestamp();

                    channel.send({ embeds: [embed] });
                }
            }
        } catch (err) {
            console.error(err);
            interaction.reply({ content: '❌ Failed to publish script. Check database logs.', ephemeral: true });
        }
    }
});

client.login(process.env.BOT_TOKEN);
