import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Physics Sim Server",
  description: "Server-based physics simulation starter with Supabase and Vercel",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="et">
      <body>{children}</body>
    </html>
  );
}
