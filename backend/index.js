require('dotenv').config();
const { Telegraf, Markup } = require('telegraf');
const admin = require('firebase-admin');

// Bot Token
const BOT_TOKEN = process.env.BOT_TOKEN || '273382504:AAEMpXj8P2nPWT7O2uDhG2r_-QSWLUqqgck';

const fs = require('fs');
const path = require('path');

// Initialize Firebase
try {
  let serviceAccount;
  const saPath = path.join(__dirname, 'serviceAccount.json');

  if (fs.existsSync(saPath)) {
    serviceAccount = require(saPath);
    console.log('Firebase Service Account loaded from file');
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    console.log('Firebase Service Account loaded from environment');
  }

  if (serviceAccount) {
    if (serviceAccount.private_key) {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
    }
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log('Firebase Admin initialized');
  } else {
    console.warn('Firebase Service Account not found. Firebase features will be disabled.');
  }
} catch (error) {
  console.error('Error initializing Firebase Admin:', error);
}

const db = admin.apps.length > 0 ? admin.firestore() : null;

const bot = new Telegraf(BOT_TOKEN);

bot.start((ctx) => {
  console.log(`Received /start from user ${ctx.from.id}`);
  ctx.reply('Welcome to DressShop! 👗\n\nTo see our collection, please share your phone number first.',
    Markup.keyboard([
      [Markup.button.contactRequest('📱 Share Phone Number')]
    ]).oneTime().resize()
  );
});

bot.on('contact', async (ctx) => {
  const contact = ctx.message.contact;
  const phoneNumber = contact.phone_number;
  const userId = ctx.from.id;

  if (db) {
    try {
      await db.collection('USERS').doc(userId.toString()).set({
        phoneNumber: phoneNumber,
        username: ctx.from.username || '',
        firstName: ctx.from.first_name || '',
        lastName: ctx.from.last_name || '',
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      });
      console.log(`Saved user ${userId} to Firebase`);
    } catch (error) {
      console.error('Error saving user to Firebase:', error);
    }
  }

  await ctx.reply(`Thank you! Your phone number (${phoneNumber}) has been registered.`, Markup.removeKeyboard());

  await ctx.reply('Now you can explore our store!',
    Markup.inlineKeyboard([
      [Markup.button.webApp('🛍️ Open Store', process.env.MINI_APP_URL || 'https://google.com')]
    ])
  );
});

bot.catch((err, ctx) => {
  console.error(`Error for ${ctx.updateType}:`, err);
});

const startBot = async () => {
  try {
    console.log('Testing bot token connection...');
    const botInfo = await bot.telegram.getMe();
    console.log(`✅ Success! Bot connected as: @${botInfo.username}`);

    console.log('Deleting any existing webhooks...');
    await bot.telegram.deleteWebhook({ drop_pending_updates: true });

    console.log('Attempting to launch bot (long polling)...');
    await bot.launch();
    console.log('✅ Bot launch promise resolved');
  } catch (err) {
    console.error('❌ Failed to connect or launch bot:', err);
    if (err.description) console.error('Error description:', err.description);
  }
};

startBot();

setInterval(() => {
  if (bot.botInfo) {
    console.log(`[Heartbeat] Bot @${bot.botInfo.username} is active`);
  }
}, 10000);

console.log('Bot initialization sequence started...');

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
