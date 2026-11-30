const BOT_TOKEN = "9077930761:AAHdKNuvi8pXAdLxoJ1GM0Ft2D-4dJdqt4A";
const ADMIN_ID = 2126793963;
const SITE_URL = "https://multimoviedownloader.pages.dev";
const SUPABASE_URL = "https://brpyyaclataxkdgkbskt.supabase.co";
const SUPABASE_KEY = "sb_publishable_GO-sp2LSA4bjKWcX2f8WAQ_p9GVA6Sc";

async function tgApi(method, payload) {
  return fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

export async function onRequestPost(context) {
  try {
    const update = await context.request.json();

    // 1. Auto-approve join request + Welcome DM
    if (update.chat_join_request) {
      const chatId = update.chat_join_request.chat.id;
      const userId = update.chat_join_request.from.id;
      const firstName = update.chat_join_request.from.first_name || "Friend";

      await tgApi("approveChatJoinRequest", { chat_id: chatId, user_id: userId });

      await tgApi("sendMessage", {
        chat_id: userId,
        text: `Welcome ${firstName}! 🎬\n\nSob latest Bollywood, South Hindi Dubbed, Bengali & Hollywood HD movies direct download korte niche click korun 👇\n\n💡 *Tip:* Kono movie khujte chaile ekhanei movie-r naam likhe pathan!`,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [[{ text: "🎬 Open Movie Website", url: SITE_URL }]]
        }
      });
      return new Response("OK", { status: 200 });
    }

    // 2. Private DM handling (/start + Movie Search / Request)
    if (update.message && update.message.chat.type === "private" && update.message.text) {
      const chatId = update.message.chat.id;
      const text = update.message.text.trim();
      const firstName = update.message.from.first_name || "User";
      const username = update.message.from.username ? `@${update.message.from.username}` : "No username";

      if (text === "/start") {
        await tgApi("sendMessage", {
          chat_id: chatId,
          text: "🍿 *Welcome to Multi Movie Downloader!*\n\nJekono movie khujte ba request korte niche *movie-r naam* likhe pathan (jemon: `Ramayana` ba `Dhurandhar`), othoba website visit korun 👇",
          parse_mode: "Markdown",
          reply_markup: {
            inline_keyboard: [[{ text: "🌐 Browse All Movies", url: SITE_URL }]]
          }
        });
        return new Response("OK", { status: 200 });
      }

      // Ignore other slash commands or very short 1-char text
      if (text.startsWith("/") || text.length < 2) {
        return new Response("OK", { status: 200 });
      }

      // Search Supabase movies table by title
      const cleanQuery = text.replace(/[%_]/g, "");
      const queryUrl = `${SUPABASE_URL}/rest/v1/movies?select=title,slug,poster_url,quality&title=ilike.*${encodeURIComponent(cleanQuery)}*&limit=3`;

      const dbRes = await fetch(queryUrl, {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      });

      const movies = dbRes.ok ? await dbRes.json() : [];

      if (Array.isArray(movies) && movies.length > 0) {
        // Movie found -> send poster + direct link
        for (const m of movies) {
          const movieLink = `${SITE_URL}/?m=${encodeURIComponent(m.slug)}`;
          const caption = `🎬 *${m.title}*\n🎞 Quality: ${m.quality || "HD"}\n\n👇 Niche click kore direct download korun:`;
          const markup = {
            inline_keyboard: [[{ text: "📥 Download Now", url: movieLink }]]
          };

          if (m.poster_url) {
            const photoRes = await tgApi("sendPhoto", {
              chat_id: chatId,
              photo: m.poster_url,
              caption: caption,
              parse_mode: "Markdown",
              reply_markup: markup
            });
            // Fallback if poster URL fails to load on Telegram
            if (!photoRes.ok) {
              await tgApi("sendMessage", {
                chat_id: chatId,
                text: caption,
                parse_mode: "Markdown",
                reply_markup: markup
              });
            }
          } else {
            await tgApi("sendMessage", {
              chat_id: chatId,
              text: caption,
              parse_mode: "Markdown",
              reply_markup: markup
            });
          }
        }
      } else {
        // Movie not found -> notify user & forward request to Admin
        await tgApi("sendMessage", {
          chat_id: chatId,
          text: `❌ *"${text}"* ekhono upload hoyni.\n\n✅ Tomar request-ta Admin-er kache pathano hoyeche! Upload holei channel-e peye jabe.`,
          parse_mode: "Markdown",
          reply_markup: {
            inline_keyboard: [[{ text: "🌐 Check Other Movies", url: SITE_URL }]]
          }
        });

        await tgApi("sendMessage", {
          chat_id: ADMIN_ID,
          text: `📩 *New Movie Request!*\n\n🎬 *Movie:* ${text}\n👤 *From:* ${firstName} (${username})\n🆔 *User ID:* \`${chatId}\``,
          parse_mode: "Markdown"
        });
      }
    }

    return new Response("OK", { status: 200 });
  } catch (e) {
    return new Response("OK", { status: 200 });
  }
}
