// import nodemailer from "nodemailer";
// import { STATUS_LABEL, OrderStatus } from "./constants";

// export async function sendMail(to: string, subject: string, html: string) {
//   if (!process.env.SMTP_HOST) {
//     console.log(`[mail skipped - SMTP not configured] to=${to} subject="${subject}"`);
//     return;
//   }
//   try {
//     const transport = nodemailer.createTransport({
//       host: process.env.SMTP_HOST,
//       port: Number(process.env.SMTP_PORT || 587),
//       auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
//     });
//     await transport.sendMail({ from: process.env.MAIL_FROM, to, subject, html });
//   } catch (e) {
//     console.error("Mail error", e);
//   }
// }

// export async function sendStatusEmail(to: string, order: any) {
//   const status = order.status as OrderStatus;
//   const tracking = order.shipment?.trackingNumber
//     ? `<p>Carrier: <b>${order.shipment.carrier || "-"}</b><br/>Tracking no: <b>${order.shipment.trackingNumber}</b>${
//         order.shipment.trackingUrl ? `<br/><a href="${order.shipment.trackingUrl}">Track your parcel</a>` : ""
//       }</p>`
//     : "";
//   await sendMail(
//     to,
//     `Order ${order.orderNumber}: ${STATUS_LABEL[status]}`,
//     `<div style="font-family:sans-serif;background:#F8F4EC;padding:24px">
//       <h2 style="color:#E5709A">Your order is now: ${STATUS_LABEL[status]}</h2>
//       <p>Order <b>${order.orderNumber}</b> - total ₹${order.total}</p>${tracking}
//       <p>Thank you for supporting handmade!</p></div>`
//   );
// }


// src/lib/mail.ts - replace sendMail
// import { Resend } from "resend";

// export async function sendMail(to: string, subject: string, html: string) {
//   if (!process.env.RESEND_API_KEY) {
//     console.log(`[mail skipped] to=${to} subject="${subject}"`);
//     return;
//   }
//   try {
//     const resend = new Resend(process.env.RESEND_API_KEY);
//     await resend.emails.send({ from: process.env.MAIL_FROM!, to, subject, html });
//   } catch (e) {
//     console.error("Mail error", e);
//   }
// }

import { Resend } from "resend";
import { STATUS_LABEL, OrderStatus } from "./constants";

export async function sendMail(to: string, subject: string, html: string) {
  if (!process.env.RESEND_API_KEY) {
    console.log(`[mail skipped - RESEND_API_KEY not set] to=${to} subject="${subject}"`);
    return;
  }
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: process.env.MAIL_FROM!,
      to,
      subject,
      html,
    });
    if (error) console.error("Mail error", error);
  } catch (e) {
    console.error("Mail error", e);
  }
}

export async function sendStatusEmail(to: string, order: any) {
  const status = order.status as OrderStatus;
  const tracking = order.shipment?.trackingNumber
    ? `<p>Carrier: <b>${order.shipment.carrier || "-"}</b><br/>Tracking no: <b>${order.shipment.trackingNumber}</b>${
        order.shipment.trackingUrl ? `<br/><a href="${order.shipment.trackingUrl}">Track your parcel</a>` : ""
      }</p>`
    : "";
  await sendMail(
    to,
    `Order ${order.orderNumber}: ${STATUS_LABEL[status]}`,
    `<div style="font-family:sans-serif;background:#F8F4EC;padding:24px">
      <h2 style="color:#E5709A">Your order is now: ${STATUS_LABEL[status]}</h2>
      <p>Order <b>${order.orderNumber}</b> - total ₹${order.total}</p>${tracking}
      <p>Thank you for supporting handmade!</p></div>`
  );
}