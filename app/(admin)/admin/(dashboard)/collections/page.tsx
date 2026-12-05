import Image from "next/image";
import Link from "next/link";
import { Edit3, Eye, EyeOff, Layers, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parseJsonArray } from "@/lib/utils";
import { AdminEmpty, AdminPageHeader } from "@/components/admin/ui";
import { DeleteForm } from "@/components/admin/delete-form";
import { deleteCollection } from "../actions";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ success?: string }>;
};

export default async function AdminCollectionsPage({ searchParams }: Props) {
  const { success } = await searchParams;
  const collections = await prisma.collection.findMany({
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    include: { featuredProduct: { select: { name: true } } },
  });

  return (
    <div>
      <AdminPageHeader
        eyebrow="Contenu"
        title="Collections"
        description="Mettez en avant vos univers sur la page d'accueil."
        action={{ href: "/admin/collections/nouvelle", label: "Nouvelle collection" }}
      />

      {success && (
        <div className="mb-5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {success === "creee"
            ? "Collection créée avec succès."
            : success === "modifiee"
              ? "Collection mise à jour."
              : "Collection supprimée."}
        </div>
      )}

      {collections.length === 0 ? (
        <AdminEmpty
          title="Aucune collection"
          description="Créez une collection pour raconter l'histoire de vos pièces et habiller la page d'accueil."
          action={{ href: "/admin/collections/nouvelle", label: "Créer la première collection" }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {collections.map((collection) => {
            const image = parseJsonArray(collection.images)[0];
            return (
              <article key={collection.id} className="admin-card overflow-hidden">
                <div className="relative aspect-[16/9] bg-cream-deep">
                  {image ? (
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center">
                      <Layers className="size-8 text-muted" strokeWidth={1.2} />
                    </div>
                  )}
                  <span className="absolute start-2 top-2 bg-ink px-2 py-1 text-[8px] uppercase tracking-[0.08em] text-cream">
                    Position {collection.position}
                  </span>
                  <span
                    className={`absolute end-2 top-2 inline-flex items-center gap-1 border px-2 py-1 text-[8px] uppercase tracking-[0.06em] ${
                      collection.visible
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-line bg-cream text-muted"
                    }`}
                  >
                    {collection.visible ? (
                      <Eye className="size-2.5" />
                    ) : (
                      <EyeOff className="size-2.5" />
                    )}
                    {collection.visible ? "Visible" : "Masquée"}
                  </span>
                </div>
                <div className="p-4">
                  <h2 className="font-display text-base uppercase tracking-tight">
                    {collection.title}
                  </h2>
                  {collection.titleAr && (
                    <p className="mt-0.5 text-[11px] text-muted" dir="rtl">
                      {collection.titleAr}
                    </p>
                  )}
                  <p className="mt-2 line-clamp-2 text-[11px] text-muted">
                    {collection.description || "Aucune description."}
                  </p>
                  <p className="mt-2 text-[10px] text-muted">
                    Produit lié :{" "}
                    <span className="text-ink">
                      {collection.featuredProduct?.name ?? "Aucun"}
                    </span>
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                    <Link
                      href={`/admin/collections/${collection.id}`}
                      className="inline-flex items-center gap-1 border border-line px-2.5 py-1.5 text-[9px] uppercase tracking-[0.06em] hover:border-ink"
                    >
                      <Edit3 className="size-2.5" />
                      Modifier
                    </Link>
                    <DeleteForm
                      action={deleteCollection}
                      id={collection.id}
                      label="Supprimer"
                      confirmMessage={`Supprimer la collection « ${collection.title} » ?`}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {collections.length > 0 && (
        <div className="mt-5 flex justify-end">
          <Link href="/admin/collections/nouvelle" className="btn btn-outline !min-h-10 !py-2.5">
            <Plus className="size-3.5" />
            Ajouter une collection
          </Link>
        </div>
      )}
    </div>
  );
}
