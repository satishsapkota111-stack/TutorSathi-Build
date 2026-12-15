import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "TutorSathi — Find the right tutor", description: "Connect students and families with tutors across Nepal.", applicationName: "TutorSathi" };
export const viewport: Viewport = { themeColor: "#145c50", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
