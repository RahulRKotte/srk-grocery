import type { Metadata, Viewport } from "next";
import "./globals.css";
import ServiceWorker from "@/frontend/components/service-worker";

export const metadata: Metadata = {
  title: "SRK Grocery | శ్రీ రామ కిరాణం",
  description: "Order wholesale and retail groceries from SRK Grocery.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SRK Grocery",
  },
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = {
  themeColor: "#17352a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="te">
      <body className="antialiased">
        <ServiceWorker />
        {children}
      </body>
    </html>
  );
}
