import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Redirects",
  description: "Choose where redirect URLs send visitors.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://use.typekit.net/bqk6vot.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
