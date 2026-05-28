import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "DetectaAI – Advanced AI Visual Intelligence Platform",
  description:
    "Real-time computer vision platform for detecting events, behaviors and anomalies using AI.",
  keywords: "AI, computer vision, surveillance, YOLO, detection, analytics",
  openGraph: {
    title: "DetectaAI",
    description: "Advanced AI Visual Intelligence Platform",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#020617] text-slate-100 antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1e293b",
              color: "#e2e8f0",
              border: "1px solid rgba(148,163,184,0.1)",
            },
          }}
        />
      </body>
    </html>
  );
}
