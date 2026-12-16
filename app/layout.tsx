import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Marvel Multiverse Archive | The Multiverse Awaits",
  description:
    "Your personal Marvel screen universe archive: explore adaptations, continuities, characters, cast and your own watch journey.",
  applicationName: "Marvel Multiverse Archive",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
