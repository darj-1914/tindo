import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tindô — Acerte no presente",
  description:
    "Conte sobre a pessoa, a ocasião e o orçamento. A gente encontra presentes que realmente combinam com quem você quer presentear.",
  applicationName: "Tindô",
  openGraph: {
    title: "Tindô — Acerte no presente",
    description:
      "Presentes que combinam com quem você ama, sem perder horas pesquisando.",
    locale: "pt_BR",
    type: "website",
  },
};

// Aplica o tema antes da página pintar, para não haver um flash de cor errada.
const SCRIPT_TEMA = `(function(){try{var s=localStorage.getItem("tindo-tema");var d=s?s==="escuro":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${jakarta.variable} ${fraunces.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
        {children}
      </body>
    </html>
  );
}
