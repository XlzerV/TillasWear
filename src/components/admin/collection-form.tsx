"use client";

import { useActionState } from "react";
import { saveCollection } from "@/app/(admin)/admin/(dashboard)/actions";
import { Field, FormAlert, FormSection, SubmitButton, ToggleRow } from "./form-ui";
import { ImageField } from "./image-field";

export type CollectionFormValues = {
  id: string;
  title: string;
  titleAr: string;
  slug: string;
  description: string;
  descriptionAr: string;
  position: number;
  visible: boolean;
  featuredProductId: string | null;
  imagesList: string[];
};

export function CollectionForm({
  collection,
  products,
}: {
  collection?: CollectionFormValues;
  products: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(saveCollection, {});

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="id" value={collection?.id ?? ""} />

      <FormAlert state={state} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <FormSection
            title="Informations collection"
            description="Cette collection est mise en avant sur la page d'accueil."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Titre (français)" htmlFor="title">
                <input
                  id="title"
                  name="title"
                  required
                  defaultValue={collection?.title}
                  className="admin-input"
                  placeholder="Héritage Amazigh"
                />
              </Field>
              <Field label="Titre (arabe)" htmlFor="titleAr">
                <input
                  id="titleAr"
                  name="titleAr"
                  dir="rtl"
                  defaultValue={collection?.titleAr}
                  className="admin-input font-arabic"
                  placeholder="الإرث الأمازيغي"
                />
              </Field>
            </div>

            <Field
              label="Slug"
              htmlFor="slug"
              hint="Laissez vide pour le générer automatiquement depuis le titre."
            >
              <input
                id="slug"
                name="slug"
                defaultValue={collection?.slug}
                className="admin-input"
                placeholder="heritage-amazigh"
              />
            </Field>

            <Field label="Description (français)" htmlFor="description">
              <textarea
                id="description"
                name="description"
                rows={4}
                defaultValue={collection?.description}
                className="admin-input resize-y"
                placeholder="Une sélection inspirée des symboles et de l'artisanat amazigh."
              />
            </Field>

            <Field label="Description (arabe)" htmlFor="descriptionAr">
              <textarea
                id="descriptionAr"
                name="descriptionAr"
                rows={4}
                dir="rtl"
                defaultValue={collection?.descriptionAr}
                className="admin-input resize-y font-arabic"
                placeholder="وصف المجموعة بالعربية…"
              />
            </Field>
          </FormSection>

          <FormSection
            title="Visuel de collection"
            description="La première image est utilisée sur la page d'accueil."
          >
            <ImageField
              initialImages={collection?.imagesList}
              max={4}
              hint="Format paysage recommandé (1600 × 900). 4 images maximum."
            />
          </FormSection>
        </div>

        <div className="space-y-5">
          <FormSection title="Publication">
            <ToggleRow
              name="visible"
              label="Visible sur le site"
              description="Seules les collections visibles apparaissent sur l'accueil."
              defaultChecked={collection?.visible ?? true}
            />
            <Field
              label="Ordre d'affichage"
              htmlFor="position"
              hint="Plus le chiffre est petit, plus la collection apparaît tôt."
            >
              <input
                id="position"
                name="position"
                type="number"
                min={0}
                step={1}
                defaultValue={collection?.position ?? 0}
                className="admin-input"
              />
            </Field>
            <div className="border-t border-line pt-4">
              <SubmitButton pending={pending} className="w-full">
                {collection ? "Mettre à jour la collection" : "Créer la collection"}
              </SubmitButton>
            </div>
          </FormSection>

          <FormSection title="Produit lié">
            <Field
              label="Produit associé"
              htmlFor="featuredProductId"
              hint="Optionnel — le produit qui illustre la collection."
            >
              <select
                id="featuredProductId"
                name="featuredProductId"
                defaultValue={collection?.featuredProductId ?? ""}
                className="admin-input"
              >
                <option value="">Aucun produit</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </Field>
          </FormSection>
        </div>
      </div>
    </form>
  );
}
