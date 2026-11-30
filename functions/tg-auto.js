const BOT_TOKEN = "9077930761:AAHdKNuvi8pXAdLxoJ1GM0Ft2D-4dJdqt4A";
const SITE_URL = "https://multimoviedownloader.pages.dev";

export async function onRequestPost(context) {
  try {
    const update = await context.request.json();

    // 1. Auto-approve join request + DM user
    if (update.chat_join_request) {
      const chatId = update.chat_join_request.chat.id;
      const userId = update.chat_join_request.from.id;
      const firstName = update.chat_join_request.from.first_name || "Friend";

      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/approveChatJoinRequest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, user_id: userId })
      });

      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: userId,
          text: `Welcome ${firstName}! 🎬\n\nSob latest Bollywood, South Hindi Dubbed, Bengali & Hollywood HD movies direct download korte niche click korun 👇`,
          reply_markup: {
            inline_keyboard: [[{ text: "🎬 Open Movie Website", url: SITE_URL }]]
          }
        })
      });
    }

    // 2. Direct /start reply in Bot DM
    if (update.message && update.message.text === "/start") {
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: update.message.chat.id,
          text: "Latest HD Movies & Web Series ek click-e download korte niche tap korun 👇",
          reply_markup: {
            inline_keyboard: [[{ text: "🍿 Browse All Movies", url: SITE_URL }]]
          }
        })
      });
    }

    return new Response("OK", { status: 200 });
  } catch (e) {
    return new Response("OK", { status: 200 });
  }
}
