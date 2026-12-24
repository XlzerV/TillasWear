import type { Metadata, Viewport } from "next";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/jost/600.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@/app/globals.css";
import { getCspNonce } from "@/lib/nonce";
import { CspNonceProvider } from "@/components/ui/csp-nonce";

export const metadata: Metadata = {
  title: {
    default: "Administration — TillasWear",
    template: "%s — Admin TillasWear",
  },
  robots: { index: false, follow: false },
  icons: { icon: "/brand/favicon-32.png" },
};

export const viewport: Viewport = {
  themeColor: "#0B0B0B",
  colorScheme: "light",
};

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const nonce = await getCspNonce();
  return (
    <html lang="fr" dir="ltr">
      <body className="admin-scope min-h-screen bg-[#f3f1ec] text-[#0b0b0b]">
        <CspNonceProvider nonce={nonce}>{children}</CspNonceProvider>
      </body>
    </html>
  );
}
