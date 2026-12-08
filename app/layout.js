import {
  Atma,
  Cormorant_Garamond,
  Great_Vibes,
  Hind_Siliguri,
  Tiro_Bangla,
} from "next/font/google";
import "./globals.css";

const atma = Atma({
  variable: "--font-atma",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const greatVibes = Great_Vibes({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600"],
});

const tiroBangla = Tiro_Bangla({
  variable: "--font-tiro",
  subsets: ["bengali", "latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata = {
  title: "Smriti — Mobile Birthday Keepsake Card",
  description:
    "An interactive, mobile-centric birthday envelope, candle wish, memory polaroids, letters, hanging notes, and peelable gift tickets.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${atma.variable} ${cormorant.variable} ${greatVibes.variable} ${hindSiliguri.variable} ${tiroBangla.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col selection:bg-[#a8823a]/25">
        {children}
      </body>
    </html>
  );
}
