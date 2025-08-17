const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

const token = process.env.BOT_TOKEN;
const bot = new TelegramBot(token, { polling: true });

// Канал для автопостинга
const CHANNEL_ID = "@xwiuxpricemarket";

// Функция получения курса
async function getTonPrice() {
  try {
    const res = await axios.get("https://api.mexc.com/api/v3/ticker/price?symbol=TONUSDT");
    const tonPriceUsd = parseFloat(res.data.price);
    const uzsRate = 12700; // примерный курс USD → UZS, можно заменить API
    const tonPriceUzs = tonPriceUsd * uzsRate + 5000;
    return Math.round(tonPriceUzs).toLocaleString("ru-RU") + " сум";
  } catch (err) {
    console.error("Ошибка получения курса:", err);
    return null;
  }
}

// Кнопка Купить
const buyKeyboard = {
  reply_markup: {
    inline_keyboard: [[{ text: "💳 Купить", url: "http://t.me/xwiux3013" }]]
  }
};

let messageId = null;

// Отправляем сообщение один раз при старте
(async () => {
  const price = await getTonPrice();
  if (price) {
    const sentMessage = await bot.sendMessage(
      CHANNEL_ID,
      `💎 Текущий курс TON: ${price}`,
      buyKeyboard
    );
    messageId = sentMessage.message_id;
  }
})();

// Обновляем сообщение каждые 15 секунд
setInterval(async () => {
  if (!messageId) return;
  const price = await getTonPrice();
  if (price) {
    try {
      await bot.editMessageText(`💎 Текущий курс TON: ${price}`, {
        chat_id: CHANNEL_ID,
        message_id: messageId,
        ...buyKeyboard
      });
    } catch (err) {
      console.error("Ошибка при обновлении сообщения:", err);
    }
  }
}, 15000);
