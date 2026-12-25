"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { saveProduct } from "@/app/(admin)/admin/(dashboard)/actions";
import { STANDARD_CATEGORIES } from "@/lib/localize";
import { Field, FormAlert, FormSection, SubmitButton, ToggleRow } from "./form-ui";
import { ImageField } from "./image-field";

const STANDARD_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

export type ProductFormValues = {
  id: string;
  name: string;
  nameAr: string;
  slug: string;
  description: string;
  descriptionAr: string;
  category: string;
  price: number;
  compareAtPrice: number | null;
  dtfEnabled: boolean;
  dtfFee: number | null;
  stock: number;
  visible: boolean;
  featured: boolean;
  imagesList: string[];
  sizesList: string[];
  colorsList: string[];
};

export function ProductForm({
  product,
  globalDtfFee = 500,
}: {
  product?: ProductFormValues;
  globalDtfFee?: number;
}) {
  const [state, formAction, pending] = useActionState(saveProduct, {});
  const [dtfEnabled, setDtfEnabled] = useState(product?.dtfEnabled ?? false);
  const [category, setCategory] = useState(product?.category ?? STANDARD_CATEGORIES[0]);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const categoryRef = useRef<HTMLDivElement>(null);
  const customSizes = (product?.sizesList ?? []).filter(
    (size) => !STANDARD_SIZES.includes(size),
  );

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!categoryRef.current?.contains(event.target as Node)) setCategoryOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="id" value={product?.id ?? ""} />

      <FormAlert state={state} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <FormSection
            title="Informations produit"
            description="Nom, description et catégorie de la pièce."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nom (français)" htmlFor="name">
                <input
                  id="name"
                  name="name"
                  required
                  defaultValue={product?.name}
                  className="admin-input"
                  placeholder="T-shirt Amazigh"
                />
              </Field>
              <Field label="Nom (arabe)" htmlFor="nameAr" hint="Affiché sur la version arabe.">
                <input
                  id="nameAr"
                  name="nameAr"
                  dir="rtl"
                  defaultValue={product?.nameAr}
                  className="admin-input font-arabic"
                  placeholder="تي شيرت أمازيغ"
                />
              </Field>
            </div>

            <Field
              label="Slug"
              htmlFor="slug"
              hint="Laissez vide pour le générer automatiquement depuis le nom."
            >
              <input
                id="slug"
                name="slug"
                defaultValue={product?.slug}
                className="admin-input"
                placeholder="t-shirt-amazigh"
              />
            </Field>

            <Field label="Description (français)" htmlFor="description">
              <textarea
                id="description"
                name="description"
                rows={5}
                defaultValue={product?.description}
                className="admin-input resize-y"
                placeholder="Coton épais, coupe oversize, sérigraphie inspirée des motifs amazighs…"
              />
            </Field>

            <Field label="Description (arabe)" htmlFor="descriptionAr">
              <textarea
                id="descriptionAr"
                name="descriptionAr"
                rows={5}
                dir="rtl"
                defaultValue={product?.descriptionAr}
                className="admin-input resize-y font-arabic"
                placeholder="وصف المنتج بالعربية…"
              />
            </Field>
          </FormSection>

          <FormSection
            title="Images"
            description="La première image sert de visuel principal."
          >
            <ImageField initialImages={product?.imagesList} />
          </FormSection>
        </div>

        <div className="space-y-5">
          <FormSection title="Publication">
            <ToggleRow
              name="visible"
              label="Visible en boutique"
              description="Les produits masqués restent accessibles dans l'admin."
              defaultChecked={product?.visible ?? true}
            />
            <ToggleRow
              name="featured"
              label="Produit mis en avant"
              description="Peut être rattaché à une collection."
              defaultChecked={product?.featured ?? false}
            />
            <div className="border-t border-line pt-4">
              <SubmitButton pending={pending} className="w-full">
                {product ? "Mettre à jour le produit" : "Créer le produit"}
              </SubmitButton>
            </div>
          </FormSection>

          <FormSection title="Tarif & stock">
            <Field label="Prix (DA)" htmlFor="price">
              <input
                id="price"
                name="price"
                type="number"
                min={0}
                step={50}
                required
                defaultValue={product?.price ?? ""}
                className="admin-input"
                placeholder="6500"
              />
            </Field>
            <Field
              label="Prix barré (DA)"
              htmlFor="compareAtPrice"
              hint="Optionnel — affiche une réduction."
            >
              <input
                id="compareAtPrice"
                name="compareAtPrice"
                type="number"
                min={0}
                step={50}
                defaultValue={product?.compareAtPrice ?? ""}
                className="admin-input"
                placeholder="6000"
              />
            </Field>
            <Field label="Stock" htmlFor="stock">
              <input
                id="stock"
                name="stock"
                type="number"
                min={0}
                step={1}
                required
                defaultValue={product?.stock ?? 0}
                className="admin-input"
              />
            </Field>
            <Field
              label="Catégorie"
              htmlFor="category"
              hint="Choisissez une catégorie existante ou saisissez-en une nouvelle."
            >
              <div ref={categoryRef} className="relative">
                <input
                  id="category"
                  name="category"
                  required
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setCategoryOpen(true);
                  }}
                  onFocus={() => setCategoryOpen(true)}
                  className="admin-input"
                  autoComplete="off"
                  role="combobox"
                  aria-expanded={categoryOpen}
                  aria-controls="product-categories-list"
                  aria-autocomplete="list"
                />
                {categoryOpen && (
                  <div
                    id="product-categories-list"
                    role="listbox"
                    className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-line bg-white shadow-lg"
                  >
                    {STANDARD_CATEGORIES.map((option) => (
                      <button
                        key={option}
                        type="button"
                        role="option"
                        aria-selected={category === option}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setCategory(option);
                          setCategoryOpen(false);
                        }}
                        className={`block w-full px-3 py-2 text-start text-[13px] transition-colors hover:bg-ink/5 ${
                          category === option ? "bg-ink/[0.04] font-medium text-ink" : "text-ink/80"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </Field>
          </FormSection>

          <FormSection
            title="Finition DTF"
            description="Proposez le choix « avec ou sans DTF » et fixez son supplément pour ce produit."
          >
            <ToggleRow
              name="dtfEnabled"
              label="Proposer le DTF"
              description="Affiche le choix « Hoodie avec DTF / sans DTF » sur la fiche produit."
              defaultChecked={dtfEnabled}
              onChange={setDtfEnabled}
            />
            {dtfEnabled && (
              <Field
                label="Supplément DTF (DA)"
                htmlFor="dtfFee"
                hint={`Laissez vide pour utiliser le supplément global (${globalDtfFee} DA). 0 = DTF inclus gratuitement.`}
              >
                <input
                  id="dtfFee"
                  name="dtfFee"
                  type="number"
                  min={0}
                  step={50}
                  defaultValue={product?.dtfFee ?? ""}
                  className="admin-input"
                  placeholder={String(globalDtfFee)}
                />
              </Field>
            )}
          </FormSection>

          <FormSection title="Tailles & couleurs">
            <div>
              <span className="admin-label">Tailles disponibles</span>
              <div className="grid grid-cols-4 gap-1.5">
                {STANDARD_SIZES.map((size) => (
                  <label
                    key={size}
                    className="flex cursor-pointer items-center justify-center border border-line bg-white py-2 text-[11px] font-medium has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-cream"
                  >
                    <input
                      type="checkbox"
                      name="sizes"
                      value={size}
                      defaultChecked={product?.sizesList.includes(size)}
                      className="sr-only"
                    />
                    {size}
                  </label>
                ))}
              </div>
            </div>
            <Field
              label="Tailles personnalisées"
              htmlFor="customSizes"
              hint="Séparées par des espaces ou des virgules."
            >
              <input
                id="customSizes"
                name="customSizes"
                defaultValue={customSizes.join(" ")}
                className="admin-input"
                placeholder="Unique, 4XL…"
              />
            </Field>
            <Field
              label="Couleurs"
              htmlFor="colors"
              hint="Séparées par des virgules."
            >
              <input
                id="colors"
                name="colors"
                defaultValue={product?.colorsList.join(", ")}
                className="admin-input"
                placeholder="Noir, Crème, Vert olive"
              />
            </Field>
          </FormSection>
        </div>
      </div>
    </form>
  );
}
