import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | Quran Library",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
