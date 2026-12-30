import { Geist, Geist_Mono } from "next/font/google";

/** Site address and fonts. Live pages import these from here: "@/resources" pulls the whole old UI library in. */

/** Canonical host is the bare apex; middleware 301s www and *.vercel.app to it. */
export const baseURL = "https://algocrew.io";

const body = Geist({ variable: "--font-body", subsets: ["latin"], display: "swap" });
const code = Geist_Mono({ variable: "--font-code", subsets: ["latin"], display: "swap" });
export const fontVariables = `${body.variable} ${code.variable}`;
