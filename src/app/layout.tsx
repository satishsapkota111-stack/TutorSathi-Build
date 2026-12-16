import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "TutorSathi — Find the right tutor", template: "%s | TutorSathi" },
  description: "Discover tutors by subject, class level and location. TutorSathi is being built for students, parents and tutors in Nepal.",
  applicationName: "TutorSathi",
  openGraph: {
    title: "TutorSathi — Find the right tutor",
    description: "A learning connection made for students, families and tutors in Nepal.",
    siteName: "TutorSathi",
    type: "website",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#145c50",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
