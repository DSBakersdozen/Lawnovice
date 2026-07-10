import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lawnovice",
  description: "India-first legal help marketplace with scheduled and urgent lawyer consultations."
};

const navItems = [
  { href: "/", label: "Marketplace" },
  { href: "/legal-line", label: "Legal Line" },
  { href: "/lawyers/apply", label: "Apply" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/admin", label: "Admin" }
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-ink/10 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-xl font-bold tracking-tight text-ink">
              Lawnnovice
            </Link>
            <nav className="flex flex-wrap items-center gap-2 text-sm text-ink/75">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-3 py-2 hover:bg-mint hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
