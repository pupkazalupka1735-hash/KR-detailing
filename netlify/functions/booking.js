
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  try {
    if ((event.body || "").length > 10000) {
      return {
        statusCode: 413,
        body: JSON.stringify({ error: "Request too large" })
      };
    }

    const data = JSON.parse(event.body || "{}");
    const { client, phone, service, date, time, comment } = data;

    if (
      ![client, phone, service, date, time].every(
        v => typeof v === "string" && v.trim()
      )
    ) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing fields" })
      };
    }

    const clean = (value, max = 200) =>
      String(value || "").trim().slice(0, max);

    const message = [
      "🚘 Новая заявка KR DETAILING",
      "",
      "👤 Имя: " + clean(client),
      "📞 Телефон: " + clean(phone),
      "🧽 Услуга: " + clean(service),
      "📅 Дата: " + clean(date),
      "🕒 Время: " + clean(time),
      "💬 Комментарий: " + clean(comment, 1000)
    ].join("\n");

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      throw new Error("Missing environment variables");
    }

    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        })
      }
    );

    if (!response.ok) throw new Error("Telegram delivery failed: " + response.status + " " + await response.text());
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true })
    };
  } catch (error) {
    console.error("Booking error:", error.message);

    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to send booking" })
    };
  }
};
