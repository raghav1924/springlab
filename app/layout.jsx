import "./globals.css";

export const metadata = {
  title: "SpringLab — Spring Physics & Micro-Interaction Studio",
  description:
    "Production-grade RK4 spring physics studio. Synthesize zero-JS CSS linear() easings, race curves side-by-side, and export Framer Motion, Tailwind v4, and WAAPI code.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased selection:bg-[#C7F241] selection:text-[#111214]">
        {children}
      </body>
    </html>
  );
}
