import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FabricAI Studio — Multi-Model Textile Design Generator",
  description:
    "Generate stunning fabric and textile designs using OpenAI, Gemini, and Stability AI. Compare results side-by-side and download your favourite patterns.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
