import type { Metadata } from "next";
import OpenText from "./OpenText";

export const metadata: Metadata = { title: "Send text | Murillo Renovation", robots: { index: false, follow: false } };

export default function TextPage() {
  return <OpenText />;
}
