import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CollectionForm } from "@/components/admin/collection-form";
import { AdminPageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NewCollectionPage() {
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div>
      <Link
        href="/admin/collections"
        className="mb-4 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3" />
        Retour aux collections
      </Link>
      <AdminPageHeader
        eyebrow="Contenu"
        title="Nouvelle collection"
        description="Créez un univers visuel et associez-lui un produit phare."
      />
      <CollectionForm products={products} />
    </div>
  );
}
