import type { StoreSettings } from "./settings";
import { formatPrice } from "./utils";

type OrderNotification = {
  orderNumber: string;
  fullName: string;
  phone: string;
  wilayaName: string;
  commune: string;
  address: string;
  deliveryType: string;
  notes: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  items: {
    name: string;
    quantity: number;
    size: string;
    color: string;
    dtf?: boolean;
    price: number;
  }[];
};

function escapeHtml(value: string | number) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function orderText(order: OrderNotification) {
  const lines = order.items.map(
    (item) =>
      `• ${item.name} × ${item.quantity}${item.size ? ` — ${item.size}` : ""}${
        item.color ? ` / ${item.color}` : ""
      }${item.dtf ? " / DTF" : ""} — ${formatPrice(item.price * item.quantity)}`,
  );
  return [
    `Nouvelle commande ${order.orderNumber}`,
    "",
    `Client : ${order.fullName}`,
    `Téléphone : ${order.phone}`,
    `Livraison : ${order.wilayaName}, ${order.commune}`,
    `Adresse : ${order.address}`,
    `Mode : ${order.deliveryType === "home" ? "À domicile" : "Bureau de livraison"}`,
    order.notes ? `Notes : ${order.notes}` : "",
    "",
    ...lines,
    "",
    `Sous-total : ${formatPrice(order.subtotal)}`,
    `Livraison : ${order.deliveryFee === 0 ? "Offerte" : formatPrice(order.deliveryFee)}`,
    `TOTAL : ${formatPrice(order.total)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

async function sendEmail(settings: StoreSettings, order: OrderNotification) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = settings.ownerEmail || process.env.OWNER_EMAIL;
  if (!apiKey || !to) return;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#0B0B0B">
      <div style="background:#0B0B0B;color:#F5F2EC;padding:24px 28px">
        <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase">TillasWear</div>
        <h1 style="font-size:28px;margin:8px 0 0;text-transform:uppercase">Nouvelle commande</h1>
      </div>
      <div style="padding:28px;border:1px solid #e5e0d6;border-top:0">
        <p style="font-size:18px;margin:0 0 4px"><strong>${escapeHtml(order.orderNumber)}</strong></p>
        <p style="color:#666;margin:0 0 20px">${new Date().toLocaleString("fr-FR")}</p>
        <h2 style="font-size:14px;text-transform:uppercase;letter-spacing:1px">Client</h2>
        <p>${escapeHtml(order.fullName)}<br>${escapeHtml(order.phone)}<br>${escapeHtml(order.wilayaName)}, ${escapeHtml(order.commune)}<br>${escapeHtml(order.address)}<br>${
          order.deliveryType === "home" ? "À domicile" : "Bureau de livraison"
        }</p>
        ${order.notes ? `<p><strong>Notes :</strong> ${escapeHtml(order.notes)}</p>` : ""}
        <h2 style="font-size:14px;text-transform:uppercase;letter-spacing:1px">Articles</h2>
        <ul style="padding-left:18px">${order.items
          .map(
            (item) =>
              `<li>${escapeHtml(item.name)} × ${escapeHtml(item.quantity)} ${item.size ? `(${escapeHtml(item.size)})` : ""} ${
                item.color ? `— ${escapeHtml(item.color)}` : ""
              }${item.dtf ? " — DTF" : ""} : ${formatPrice(item.price * item.quantity)}</li>`,
          )
          .join("")}</ul>
        <hr style="border:0;border-top:1px solid #e5e0d6;margin:20px 0">
        <p>Sous-total : <strong>${formatPrice(order.subtotal)}</strong></p>
        <p>Livraison : <strong>${
          order.deliveryFee === 0 ? "Offerte" : formatPrice(order.deliveryFee)
        }</strong></p>
        <p style="font-size:20px">Total : <strong>${formatPrice(order.total)}</strong></p>
      </div>
    </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "TillasWear <onboarding@resend.dev>",
        to: [to],
        subject: `Nouvelle commande ${order.orderNumber} — ${formatPrice(order.total)}`,
        html,
        text: orderText(order),
      }),
    });
    if (!res.ok) console.error("Resend email failed", res.status, await res.text());
  } catch (error) {
    console.error("Resend email error", error);
  }
}

async function sendTelegram(settings: StoreSettings, order: OrderNotification) {
  const token = settings.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN;
  const chatId = settings.telegramChatId || process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: orderText(order),
        disable_web_page_preview: true,
      }),
    });
    if (!res.ok) console.error("Telegram notification failed", res.status);
  } catch (error) {
    console.error("Telegram error", error);
  }
}

export async function notifyOwner(settings: StoreSettings, order: OrderNotification) {
  await Promise.allSettled([sendEmail(settings, order), sendTelegram(settings, order)]);
}
