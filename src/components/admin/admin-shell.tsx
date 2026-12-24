"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Truck,
  X,
} from "lucide-react";
import { FileClock, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Permission } from "@/lib/rbac";

const links: { href: string; label: string; Icon: typeof Package; exact?: boolean; permission: Permission }[] = [
  { href: "/admin", label: "Tableau de bord", Icon: LayoutDashboard, exact: true, permission: "dashboard:read" },
  { href: "/admin/produits", label: "Produits", Icon: Package, permission: "products:read" },
  { href: "/admin/collections", label: "Collections", Icon: Layers, permission: "collections:read" },
  { href: "/admin/commandes", label: "Commandes", Icon: ShoppingCart, permission: "orders:read" },
  { href: "/admin/livraison", label: "Livraison", Icon: Truck, permission: "delivery:read" },
  { href: "/admin/newsletter", label: "Newsletter", Icon: Mail, permission: "newsletter:read" },
  { href: "/admin/parametres", label: "Paramètres", Icon: Settings, permission: "settings:read" },
  { href: "/admin/securite", label: "Sécurité & 2FA", Icon: ShieldCheck, permission: "security:write" },
  { href: "/admin/journal", label: "Journal d'audit", Icon: FileClock, permission: "audit:read" },
];

function readCsrfCookie() {
  if (typeof document === "undefined") return "";
  return (
    document.cookie
      .split("; ")
      .find((entry) => entry.startsWith("__Host-tillaswear_csrf="))
      ?.split("=")[1] || ""
  );
}

export function AdminShell({
  children,
  session,
}: {
  children: React.ReactNode;
  session: { name: string; email: string; permissions: Permission[] };
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        headers: { "x-csrf-token": readCsrfCookie() },
      });
    } finally {
      window.location.href = "/admin/login";
    }
  }

  const nav = (
    <nav className="flex flex-col gap-0.5">
      {links.filter(({ permission }) => session.permissions.includes(permission)).map(({ href, label, Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 border-s-2 px-4 py-2.5 text-[12px] transition-colors",
              active
                ? "border-accent bg-ink-soft text-cream"
                : "border-transparent text-ink/60 hover:bg-cream-deep/60 hover:text-ink",
            )}
          >
            <Icon className="size-4" strokeWidth={1.6} />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-60 flex-col border-e border-line bg-cream lg:flex">
        <div className="border-b border-line px-5 py-5">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center bg-ink font-display text-sm text-cream">
              T
            </span>
            <span>
              <span className="block font-display text-sm uppercase leading-none">
                TILLIS<span className="text-accent">WEAR</span>
              </span>
              <span className="mt-1 block text-[8px] uppercase tracking-[0.2em] text-muted">
                Administration
              </span>
            </span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto py-4">{nav}</div>
        <div className="border-t border-line p-4">
          <p className="truncate text-[11px] font-medium">{session.name}</p>
          <p className="truncate text-[10px] text-muted">{session.email}</p>
          <div className="mt-3 flex flex-col gap-1.5">
            <Link
              href="/fr"
              target="_blank"
              className="flex items-center gap-2 text-[10px] text-muted transition-colors hover:text-ink"
            >
              <ExternalLink className="size-3" />
              Voir la boutique
            </Link>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="flex items-center gap-2 text-[10px] text-muted transition-colors hover:text-red-600"
            >
              <LogOut className="size-3" />
              {loggingOut ? "Déconnexion…" : "Se déconnecter"}
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:ps-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-cream/95 px-4 backdrop-blur sm:px-6 lg:h-16">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid size-9 place-items-center border border-line lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="size-4" />
            </button>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
              Administration
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-[10px] text-muted sm:block">
              Connecté·e — {session.email}
            </span>
            <span className="grid size-7 place-items-center bg-accent text-[10px] font-bold text-ink">
              {session.name.charAt(0).toUpperCase()}
            </span>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      <div
        className={cn(
          "fixed inset-0 z-50 bg-ink/40 transition-opacity lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-[51] flex w-72 flex-col bg-cream shadow-2xl transition-transform lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <span className="font-display text-sm uppercase">
            TILLIS<span className="text-accent">WEAR</span>
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="grid size-8 place-items-center border border-line"
            aria-label="Fermer le menu"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-4">{nav}</div>
        <div className="border-t border-line p-4">
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 text-[11px] text-muted"
          >
            <LogOut className="size-3.5" />
            Se déconnecter
          </button>
        </div>
      </aside>
    </div>
  );
}
