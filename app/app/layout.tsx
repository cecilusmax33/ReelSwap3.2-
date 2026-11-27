import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReelSwap3.2 by Catalyst Vector AIA",
  description:
    "Upload a photo, pick a template video, and get back a new video starring the person in your photo — exact moves and words in sync.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="brand">ReelSwap<span>3.2</span></div>
          <div className="brand-sub">by Catalyst Vector AIA</div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          ReelSwap3.2 by Catalyst Vector AIA — video-to-video character replacement.
          Local Wan 2.2 Animate first, fal.ai hosted fallback.
        </footer>
      </body>
    </html>
  );
}
