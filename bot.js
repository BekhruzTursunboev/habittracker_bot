require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

// Replace with your token from BotFather
const token = '8627020096:AAFb4L-MAl5dM46mg4qOvpWCJHBTc5YxrM0';

// Initialize bot with polling
const bot = new TelegramBot(token, { polling: true });

// Replace this URL with your hosted Web App URL or ngrok URL for local testing
const webAppUrl = process.env.WEB_APP_URL || 'habittracker-bot.vercel.app'; // Change this once deployed!

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  bot.sendMessage(chatId, 'Welcome to Habit Tracker! Track your daily habits easily.', {
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Open Habit Tracker', web_app: { url: webAppUrl } }]
      ]
    }
  });
});

console.log('Bot is running...');
