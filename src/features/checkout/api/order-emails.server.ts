/**
 * Sends transactional order emails via the Resend connector gateway.
 * Server-only. Failures are logged but never throw so webhook processing
 * (marking the order paid, decrementing stock) is never blocked by email.
 */

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";
const FROM = "Swoosh <onboarding@resend.dev>";

export interface OrderEmailItem {
  product_name: string;
  variant_label: string | null;
  unit_price: number;
  quantity: number;
}

export interface OrderEmailData {
  to: string;
  orderId: string;
  total: number;
  currency: string;
  items: OrderEmailItem[];
}

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

function itemRows(items: OrderEmailItem[], currency: string) {
  return items
    .map(
      (i) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #eee;">
          <strong>${escapeHtml(i.product_name)}</strong><br/>
          <span style="color:#666;font-size:13px;">${escapeHtml(i.variant_label ?? "")} × ${i.quantity}</span>
        </td>
        <td style="padding:10px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap;">
          ${money(i.unit_price * i.quantity, currency)}
        </td>
      </tr>`,
    )
    .join("");
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shell(title: string, intro: string, data: OrderEmailData) {
  const shortId = data.orderId.slice(0, 8).toUpperCase();
  return `
  <div style="background:#f5f5f5;padding:32px 0;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;">
      <div style="background:#111;color:#fff;padding:24px 32px;">
        <span style="font-size:22px;font-weight:800;letter-spacing:-0.5px;">SWOOSH</span>
      </div>
      <div style="padding:32px;">
        <h1 style="margin:0 0 8px;font-size:22px;color:#111;">${title}</h1>
        <p style="margin:0 0 24px;color:#555;font-size:15px;line-height:1.5;">${intro}</p>
        <p style="margin:0 0 16px;color:#888;font-size:13px;">Order #${shortId}</p>
        <table style="width:100%;border-collapse:collapse;">
          ${itemRows(data.items, data.currency)}
          <tr>
            <td style="padding:16px 0 0;font-weight:700;color:#111;">Total</td>
            <td style="padding:16px 0 0;font-weight:700;text-align:right;color:#111;">
              ${money(data.total, data.currency)}
            </td>
          </tr>
        </table>
      </div>
      <div style="padding:20px 32px;background:#fafafa;color:#999;font-size:12px;text-align:center;">
        Thanks for shopping with Swoosh.
      </div>
    </div>
  </div>`;
}

async function sendEmail(subject: string, html: string, to: string) {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  if (!lovableKey || !resendKey) {
    console.error("Order email skipped: missing LOVABLE_API_KEY or RESEND_API_KEY");
    return;
  }
  const res = await fetch(`${GATEWAY_URL}/emails`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": resendKey,
    },
    body: JSON.stringify({ from: FROM, to: [to], subject, html }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`Resend send failed (${res.status}): ${body}`);
  }
}

export async function sendOrderEmails(data: OrderEmailData) {
  try {
    await sendEmail(
      "Your Swoosh order is confirmed",
      shell(
        "Order confirmed 🎉",
        "We've received your order and are getting it ready. Here's a summary:",
        data,
      ),
      data.to,
    );
    await sendEmail(
      "Your Swoosh payment receipt",
      shell(
        "Payment received",
        `We've successfully charged ${money(data.total, data.currency)} for your order. This is your receipt.`,
        data,
      ),
      data.to,
    );
  } catch (err) {
    console.error("sendOrderEmails error:", err);
  }
}
