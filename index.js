require('dotenv').config();
const { Client, GatewayIntentBits, Partials } = require('discord.js');


const TOKEN = process.env.TOKEN;
const MOD_LOG_CHANNEL_ID = process.env.MOD_LOG_CHANNEL_ID;
const VERIFIED_ROLE_ID = process.env.VERIFIED_ROLE_ID;
const RULES_CHANNEL_ID = process.env.RULES_CHANNEL_ID;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.User, Partials.GuildMember],
});


client.once('ready', () => {
    console.log(`✅ Logged in as ${client.user.tag}`);
});

// event to log a message everytime a person verifies
client.on('guildMemberUpdate', async (oldMember, newMember) => {
  const hadRole = oldMember.roles.cache.has(VERIFIED_ROLE_ID);
  const hasRole = newMember.roles.cache.has(VERIFIED_ROLE_ID);

  // User just got verified
  if (!hadRole && hasRole) {
    const logChannel = newMember.guild.channels.cache.get(MOD_LOG_CHANNEL_ID);
    if (logChannel) {
      logChannel.send(`✅ **${newMember.user.tag}** verified successfully! 🎉`);
    }

    // Send thank-you DM
    try {
      await newMember.send(`
תודה רבה על האימות! 🎉  
תיהנה/י מהשהייה שלך בשרת 😄
`);
    } catch {
      console.log(`❌ Could not DM ${newMember.user.tag} for thank you message`);
    }
  }
});


// event for when a person leaves it will send a message in the mog log letting us know.
client.on('guildMemberRemove', async (member) => {
    const logChannel = member.guild.channels.cache.get(MOD_LOG_CHANNEL_ID);

     // if the channel was found we emmit a message to the server that the user left
    if (logChannel) {
        logChannel.send(`💔 ${member.user.tag} has left the server.`);
    }
});

// event for when a person joins. and hasnt verfied for 10 hours they will get a message to verify.
client.on('guildMemberAdd', async (member) => {
  setTimeout(async () => {
    // Re-fetch member to ensure data is fresh
    const refreshedMember = await member.guild.members.fetch(member.id).catch(() => null);
    if (!refreshedMember) return;

    // If already verified, do nothing
    if (refreshedMember.roles.cache.has(VERIFIED_ROLE_ID)) return;

    // Hebrew DM message
    const dmMessage = `
היי 👋

שמנו לב שעדיין לא השלמת את האימות בשרת.

האימות ממש פשוט ולוקח כמה שניות:
👉 כנס/י לערוץ <#${RULES_CHANNEL_ID}>  
👉 קרא/י את החוקים  
👉 ולחץ/י על סימן ה־✅ כדי להתאמת

אם משהו לא ברור או שיש בעיה —  
צוות התמיכה שלנו תמיד זמין 💙  
אפשר לפתוח טיקט בכל זמן.

מחכים לראות אותך בפנים 😊
`;

    try {
      await refreshedMember.send(dmMessage);
    } catch (err) {
      console.log(`❌ Could not DM ${refreshedMember.user.tag}`);
    }
  },15 * 60 * 1000); // Message will send after 15 minutes.
});


client.login(TOKEN);
