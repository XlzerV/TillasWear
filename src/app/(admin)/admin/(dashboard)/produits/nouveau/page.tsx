import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { AdminPageHeader } from "@/components/admin/ui";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const settings = await getSettings();
  return (
    <div>
      <Link
        href="/admin/produits"
        className="mb-4 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3" />
        Retour aux produits
      </Link>
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Nouveau produit"
        description="Renseignez les informations, les photos et le stock de votre pièce."
      />
      <ProductForm globalDtfFee={settings.dtfFee} />
    </div>
  );
}
