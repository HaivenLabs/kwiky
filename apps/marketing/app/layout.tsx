import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@haiven/design-tokens/css";
import "./styles.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://haiven.studio"),
  title: "qurl — QR codes without the weird stuff",
  description: "Make expressive QR codes that point directly where you choose. Make expressive QR codes with one secure Haiven account.",
  alternates: { canonical: "/products/qurl/" },
  openGraph: {
    title: "qurl — QR codes without the weird stuff",
    description: "Direct, beautifully customizable QR codes. Made for people, not surprise redirects.",
    url: "/products/qurl/",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body data-haiven-product="qurl">{children}</body>
    </html>
  );
}
