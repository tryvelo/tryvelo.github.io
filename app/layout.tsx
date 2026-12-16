import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import Seasons from "@/components/Seasons";
import SoundEffects from "@/components/SoundEffects";

const font = Bricolage_Grotesque({ subsets: ["latin"] });
export const metadata: Metadata = { title: "Velo", description: "A tactile weekly planner" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={font.className}>
        {/* Applies the saved theme before the app loads, to avoid a flash. */}
        <script dangerouslySetInnerHTML={{ __html: `try{var v=JSON.parse(localStorage.getItem("weekboard-vars")||"{}");for(var k in v)document.documentElement.style.setProperty(k,v[k])}catch(e){}` }} /><SoundEffects /><Seasons />{children}</body>
    </html>
  );
}
