import { env } from "cloudflare:workers";

export function GET(request: Request) {
  const orderId = new URL(request.url).searchParams.get("orderId");
  const headers = { "Cache-Control": "no-store" };

  if (!orderId || !/^SRK-\d{8}-[0-9A-F]{6}$/.test(orderId)) {
    return new Response("Invalid order number.", { status: 400, headers });
  }

  const phone = env.OWNER_WHATSAPP?.trim().replace(/^\+/, "");
  if (!phone || !/^[1-9]\d{7,14}$/.test(phone)) {
    return new Response("WhatsApp sharing is unavailable.", {
      status: 503,
      headers,
    });
  }

  const target = new URL(`https://wa.me/${phone}`);
  target.searchParams.set(
    "text",
    `శ్రీ రామ కిరాణం ఆర్డర్ బిల్లు ${orderId}. Please find the bill PDF.`,
  );

  return new Response(null, {
    status: 302,
    headers: { ...headers, Location: target.href, "Referrer-Policy": "no-referrer" },
  });
}
