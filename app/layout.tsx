import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import HolidayAudioControl from "./components/HolidayAudioControl";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Adventskalender",
  description: "Ein weihnachtlicher Quiz-Adventskalender.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        className="min-h-full flex flex-col"
        style={{
          backgroundImage: "url('/christmas-lantern-background.png')",
          backgroundPosition: "center",
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundAttachment: "fixed",
        }}
      >
        <HolidayAudioControl />
        {children}
      </body>
    </html>
  );
}
