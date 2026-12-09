import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CareerHub Admin Panel",
  description: "Manage CareerHub courses, exams, mock tests, users, content, and inquiries.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#0B1020] text-slate-100">{children}</body>
    </html>
  );
}
