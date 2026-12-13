import type { Metadata } from "next";
import { Google_Sans_Flex, Instrument_Serif } from "next/font/google";
import Header from "./Header";
import Trail from "./Trail";
import "./globals.css";

const sans = Google_Sans_Flex({ variable: "--font-sans", subsets: ["latin"], weight: "variable" });
const serif = Instrument_Serif({ variable: "--font-serif", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "For the Curious",
  description: "Big questions, little wonders, and everything in between.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <footer className="footer">
          <div className="footer-top">
            <img src="/logo.svg" alt="For the Curious" />
            <p>Fun facts and honest answers for people who never stopped asking why.</p>
          </div>
          <small>© 2026 Mariana · A Vibe Coding project</small>
        </footer>
        <Trail />
      </body>
    </html>
  );
}
