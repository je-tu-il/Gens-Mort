import type { Metadata } from "next";
import { Sidebar } from "@/components/ui/Sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Le Metaverse des Souvenirs",
  description: "Un espace doux pour vos souvenirs",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="memories-shell antialiased flex h-dvh overflow-hidden bg-[#14111d] text-white/90" suppressHydrationWarning>
        <a className="memories-skip" href="#contenu">Aller au contenu</a>
        <Sidebar />
        <main id="contenu" className="memories-content flex-1 overflow-auto">
          {children}
        </main>
      </body>
    </html>
  );
}
