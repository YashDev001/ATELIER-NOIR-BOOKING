const BRAND = process.env.NEXT_PUBLIC_APP_NAME || "ATELIER NOIR";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

function layout(title, bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f6f5f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111111;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #e5e5e5;">
          <tr>
            <td style="padding:28px 32px;border-bottom:1px solid #111111;text-align:center;">
              <span style="font-size:20px;letter-spacing:0.28em;font-weight:700;text-transform:uppercase;color:#111111;">${BRAND}</span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px;background:#fafaf9;border-top:1px solid #e5e5e5;text-align:center;font-size:12px;color:#666666;">
              <p style="margin:0 0 6px;">&copy; ${new Date().getFullYear()} ${BRAND}. All rights reserved.</p>
              <p style="margin:0;"><a href="${APP_URL}/shop" style="color:#111111;text-decoration:underline;">Explore Collection</a> &middot; <a href="${APP_URL}/account" style="color:#111111;text-decoration:underline;">My Account</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function welcomeEmailTemplate({ name }) {
  return layout(
    `Welcome to ${BRAND}`,
    `
    <h1 style="margin:0 0 16px;font-size:22px;font-weight:600;letter-spacing:0.04em;">Welcome, ${name || "Valued Member"}</h1>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#333333;">
      Thank you for joining <strong>${BRAND}</strong>. Your account is now active, giving you early access to seasonal archives, saved wishlists, and effortless order tracking.
    </p>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#555555;">
      Use code <strong style="background:#111111;color:#ffffff;padding:3px 8px;letter-spacing:0.1em;">WELCOME10</strong> at checkout for 10% off your first order above ₹999.
    </p>
    <a href="${APP_URL}/shop" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;padding:12px 28px;font-size:13px;letter-spacing:0.15em;text-transform:uppercase;">Start Shopping</a>
    `
  );
}

export function orderConfirmationTemplate({ order, userName }) {
  const rows = (order.items || [])
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #eeeeee;font-size:14px;">
          <strong>${item.productName}</strong><br/>
          <span style="color:#666666;font-size:12px;">Size: ${item.size} &middot; Color: ${item.colorName} &middot; Qty: ${item.quantity}</span>
        </td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid #eeeeee;font-size:14px;font-weight:600;">
          ${formatINR(item.price * item.quantity)}
        </td>
      </tr>`
    )
    .join("");

  return layout(
    `Order Confirmed - ${order.orderNumber}`,
    `
    <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;">Order Confirmed</h1>
    <p style="margin:0 0 20px;font-size:14px;color:#555555;">
      Hi ${userName || "Customer"}, we've received your order <strong>#${order.orderNumber}</strong> (${order.paymentMethod}).
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
      ${rows}
      <tr>
        <td style="padding:8px 0;font-size:13px;color:#555555;">Subtotal</td>
        <td align="right" style="padding:8px 0;font-size:13px;">${formatINR(order.subtotal)}</td>
      </tr>
      ${
        order.discount > 0
          ? `<tr><td style="padding:6px 0;font-size:13px;color:#15803d;">Discount</td><td align="right" style="padding:6px 0;font-size:13px;color:#15803d;">-${formatINR(order.discount)}</td></tr>`
          : ""
      }
      <tr>
        <td style="padding:6px 0;font-size:13px;color:#555555;">Shipping</td>
        <td align="right" style="padding:6px 0;font-size:13px;">${order.shippingFee === 0 ? "FREE" : formatINR(order.shippingFee)}</td>
      </tr>
      <tr>
        <td style="padding:6px 0;font-size:13px;color:#555555;">GST (12%)</td>
        <td align="right" style="padding:6px 0;font-size:13px;">${formatINR(order.tax)}</td>
      </tr>
      <tr>
        <td style="padding:12px 0;border-top:2px solid #111111;font-size:16px;font-weight:700;">Total</td>
        <td align="right" style="padding:12px 0;border-top:2px solid #111111;font-size:16px;font-weight:700;">${formatINR(order.total)}</td>
      </tr>
    </table>
    <a href="${APP_URL}/order-success/${order.id}" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;">View Order & Invoice</a>
    `
  );
}

export function orderShippedTemplate({ order, userName }) {
  return layout(
    `Your Order Has Shipped - ${order.orderNumber}`,
    `
    <h1 style="margin:0 0 12px;font-size:22px;font-weight:600;">Your Order is on the Way</h1>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#333333;">
      Hi ${userName || "Customer"}, your order <strong>#${order.orderNumber}</strong> has been dispatched.
    </p>
    <div style="background:#f6f5f3;padding:16px;margin-bottom:24px;border-left:3px solid #111111;">
      <p style="margin:0 0 6px;font-size:13px;"><strong>Courier Partner:</strong> ${order.courierName || "Delhivery Express"}</p>
      <p style="margin:0;font-size:13px;"><strong>Tracking ID:</strong> ${order.trackingId || "Pending Update"}</p>
    </div>
    <a href="${APP_URL}/account" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;">Track Order</a>
    `
  );
}

export function orderDeliveredTemplate({ order, userName }) {
  return layout(
    `Delivered - ${order.orderNumber}`,
    `
    <h1 style="margin:0 0 12px;font-size:22px;font-weight:600;">Your Order Has Been Delivered</h1>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#333333;">
      Hi ${userName || "Customer"}, order <strong>#${order.orderNumber}</strong> has arrived. We hope these pieces elevate your wardrobe.
    </p>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#555555;">
      Your feedback helps our atelier refine every silhouette. Share a review on the product page whenever you're ready.
    </p>
    <a href="${APP_URL}/account" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;">Leave a Review</a>
    `
  );
}

export function returnStatusTemplate({ order, userName }) {
  return layout(
    `Return Update - ${order.orderNumber}`,
    `
    <h1 style="margin:0 0 12px;font-size:22px;font-weight:600;">Return / Refund Update</h1>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#333333;">
      Hi ${userName || "Customer"}, the return request for order <strong>#${order.orderNumber}</strong> has been updated to:
    </p>
    <p style="margin:0 0 24px;font-size:16px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">
      Status: ${order.returnStatus}
    </p>
    <a href="${APP_URL}/account" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;padding:12px 24px;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;">View Account</a>
    `
  );
}
