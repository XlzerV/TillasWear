import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <Image
          src="/images/hero-2.jpg"
          alt="TillasWear"
          fill
          priority
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-cream">
          <p className="text-[10px] uppercase tracking-[0.24em] text-accent">
            Espace privé
          </p>
          <p className="mt-4 font-display text-5xl uppercase leading-none tracking-tight">
            TILLIS
            <br />
            WEAR
          </p>
          <p className="mt-5 max-w-xs text-sm text-cream/50">
            Gestion de la boutique, des collections et des commandes.
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-center px-6 py-14 sm:px-12 lg:px-20">
        <div className="w-full max-w-sm">
          <a
            href="/fr"
            className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-3" />
            Retour à la boutique
          </a>
          <p className="mt-12 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-deep">
            TillasWear — Administration
          </p>
          <h1 className="mt-3 font-display text-4xl uppercase tracking-tight">
            Connexion
          </h1>
          <p className="mt-3 text-sm text-muted">
            Accédez au tableau de bord de la boutique.
          </p>
          <div className="mt-8">
            <LoginForm />
          </div>
          <p className="mt-8 border-t border-line pt-4 text-[10px] leading-relaxed text-muted">
            Les identifiants sont définis par les variables{" "}
            <code className="bg-cream-deep px-1">ADMIN_EMAIL</code> et{" "}
            <code className="bg-cream-deep px-1">ADMIN_PASSWORD</code> lors de
            l&apos;initialisation de la base.
          </p>
        </div>
      </div>
    </div>
  );
}
