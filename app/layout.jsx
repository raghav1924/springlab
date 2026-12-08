import "./globals.css";

export const metadata = {
  title: "SpringLab — Interactive Spring Physics & Micro-Interaction Studio",
  description:
    "Tune RK4 spring physics, synthesize zero-JS CSS linear() easings, race curves side-by-side, and export Framer Motion, Tailwind v4, and WAAPI code.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-obsidian font-sans text-zinc-100 antialiased selection:bg-amber-500/30 selection:text-amber-200">
        {children}
      </body>
    </html>
  );
}
