import type { Metadata, Viewport } from "next";
import { NanitNotchExperience } from "./NanitNotchExperience";
import "./nanit-notch.css";

const PAGE_URL = "https://presler.me/nanit-notch";
const PAGE_TITLE = "Nanit Notch: quiet baby monitor for Mac";
const PAGE_DESCRIPTION =
  "Your Nanit camera, tucked into the MacBook notch. Opens when a nap starts, grows on motion or crying with a 3-second cancel, and detaches into a draggable Liquid Glass window. Free and open source for macOS 14+.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/nanit-notch" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: "Nanit Notch",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FBFBFD",
  colorScheme: "light",
};

export default function NanitNotchPage() {
  return <NanitNotchExperience />;
}
