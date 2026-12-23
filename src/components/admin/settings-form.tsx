"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/(admin)/admin/(dashboard)/actions";
import type { StoreSettings } from "@/lib/settings";
import { Field, FormAlert, FormSection, SubmitButton, ToggleRow } from "./form-ui";

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const [state, formAction, pending] = useActionState(saveSettings, {});

  return (
    <form action={formAction} className="space-y-5">
      <FormAlert state={state} />

      <div className="grid gap-5 xl:grid-cols-2">
        <FormSection
          title="Bandeau d'annonce"
          description="Le message affiché en haut du site, visible sur toutes les pages."
        >
          <ToggleRow
            name="announcementEnabled"
            label="Afficher le bandeau"
            description="Désactivez-le pour masquer l'annonce sans la supprimer."
            defaultChecked={settings.announcementEnabled}
          />
          <Field label="Annonce (français)" htmlFor="announcement">
            <input
              id="announcement"
              name="announcement"
              required
              maxLength={300}
              defaultValue={settings.announcement}
              className="admin-input"
            />
          </Field>
          <Field label="Annonce (arabe)" htmlFor="announcementAr">
            <input
              id="announcementAr"
              name="announcementAr"
              maxLength={300}
              dir="rtl"
              defaultValue={settings.announcementAr}
              className="admin-input font-arabic"
            />
          </Field>
          <Field
            label="Seuil de livraison gratuite"
            htmlFor="freeShippingThreshold"
            hint="Nombre d'articles à partir duquel la livraison est offerte."
          >
            <input
              id="freeShippingThreshold"
              name="freeShippingThreshold"
              type="number"
              min={1}
              max={20}
              required
              defaultValue={settings.freeShippingThreshold}
              className="admin-input max-w-32"
            />
          </Field>
        </FormSection>

        <FormSection
          title="Contact & WhatsApp"
          description="Ces informations alimentent le bouton WhatsApp et le pied de page."
        >
          <Field
            label="Numéro WhatsApp"
            htmlFor="whatsappNumber"
            hint="Format international sans + ni espaces, ex. 213555000000."
          >
            <input
              id="whatsappNumber"
              name="whatsappNumber"
              required
              defaultValue={settings.whatsappNumber}
              className="admin-input"
            />
          </Field>
          <Field label="Téléphone affiché" htmlFor="contactPhone">
            <input
              id="contactPhone"
              name="contactPhone"
              defaultValue={settings.contactPhone}
              className="admin-input"
            />
          </Field>
          <Field label="Email de contact" htmlFor="contactEmail">
            <input
              id="contactEmail"
              name="contactEmail"
              type="email"
              required
              defaultValue={settings.contactEmail}
              className="admin-input"
            />
          </Field>
          <Field
            label="Email du propriétaire"
            htmlFor="ownerEmail"
            hint="Reçoit les notifications de nouvelle commande."
          >
            <input
              id="ownerEmail"
              name="ownerEmail"
              type="email"
              required
              defaultValue={settings.ownerEmail}
              className="admin-input"
            />
          </Field>
        </FormSection>

        <FormSection
          title="Réseaux sociaux"
          description="Laissez vide pour masquer un réseau du pied de page."
        >
          <Field label="Facebook" htmlFor="socialFacebook">
            <input
              id="socialFacebook"
              name="socialFacebook"
              defaultValue={settings.socialFacebook}
              className="admin-input"
              placeholder="https://facebook.com/tillaswear"
            />
          </Field>
          <Field label="Instagram" htmlFor="socialInstagram">
            <input
              id="socialInstagram"
              name="socialInstagram"
              defaultValue={settings.socialInstagram}
              className="admin-input"
              placeholder="https://instagram.com/tillaswear"
            />
          </Field>
          <Field label="X / Twitter" htmlFor="socialTwitter">
            <input
              id="socialTwitter"
              name="socialTwitter"
              defaultValue={settings.socialTwitter}
              className="admin-input"
              placeholder="https://x.com/tillaswear"
            />
          </Field>
          <Field label="TikTok" htmlFor="socialTiktok">
            <input
              id="socialTiktok"
              name="socialTiktok"
              defaultValue={settings.socialTiktok}
              className="admin-input"
              placeholder="https://tiktok.com/@tillaswear"
            />
          </Field>
        </FormSection>

        <FormSection
          title="Pixels & analytics"
          description="Collez uniquement l'identifiant du pixel, pas le script complet."
        >
          <Field label="Facebook Pixel ID" htmlFor="facebookPixel">
            <input
              id="facebookPixel"
              name="facebookPixel"
              defaultValue={settings.facebookPixel}
              className="admin-input"
              placeholder="1234567890"
            />
          </Field>
          <Field label="TikTok Pixel ID" htmlFor="tiktokPixel">
            <input
              id="tiktokPixel"
              name="tiktokPixel"
              defaultValue={settings.tiktokPixel}
              className="admin-input"
              placeholder="CXXXXXXXXXXXXXXXX"
            />
          </Field>
        </FormSection>

        <FormSection
          title="Notifications Telegram"
          description="Optionnel — recevez chaque commande directement sur Telegram."
        >
          <Field label="Token du bot" htmlFor="telegramBotToken">
            <input
              id="telegramBotToken"
              name="telegramBotToken"
              defaultValue={settings.telegramBotToken}
              className="admin-input"
              placeholder="123456:ABC-DEF…"
              autoComplete="off"
            />
          </Field>
          <Field label="Chat ID" htmlFor="telegramChatId">
            <input
              id="telegramChatId"
              name="telegramChatId"
              defaultValue={settings.telegramChatId}
              className="admin-input"
              placeholder="-1001234567890"
            />
          </Field>
          <p className="border border-line bg-cream/40 p-3 text-[10px] text-muted">
            Les emails de commande utilisent la clé <code>RESEND_API_KEY</code>{" "}
            configurée dans les variables d&apos;environnement du serveur.
          </p>
        </FormSection>

        <FormSection
          title="SEO"
          description="Titre et description par défaut utilisés sur les pages."
        >
          <Field label="Meta titre" htmlFor="metaTitle">
            <input
              id="metaTitle"
              name="metaTitle"
              maxLength={200}
              defaultValue={settings.metaTitle}
              className="admin-input"
            />
          </Field>
          <Field label="Meta description" htmlFor="metaDescription">
            <textarea
              id="metaDescription"
              name="metaDescription"
              rows={4}
              maxLength={400}
              defaultValue={settings.metaDescription}
              className="admin-input resize-y"
            />
          </Field>
        </FormSection>

        <FormSection
          title="Option impression DTF"
          description="Supplement appliqué quand le client choisit « Hoodie avec DTF ». Le prix de base du hoodie se modifie dans Produits."
        >
          <Field label="Supplément DTF (DA)" htmlFor="dtfFee">
            <input
              id="dtfFee"
              name="dtfFee"
              type="number"
              min={0}
              step={50}
              required
              defaultValue={settings.dtfFee}
              className="admin-input"
            />
          </Field>
          <p className="text-[10px] text-muted">
            0 = l&apos;impression DTF est incluse sans supplément.
          </p>
        </FormSection>

        <FormSection
          title="Tarifs de livraison par défaut"
          description="Utilisés pour les wilayas sans tarif spécifique."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Domicile (DA)" htmlFor="defaultHomeFee">
              <input
                id="defaultHomeFee"
                name="defaultHomeFee"
                type="number"
                min={0}
                step={50}
                required
                defaultValue={settings.defaultHomeFee}
                className="admin-input"
              />
            </Field>
            <Field label="Bureau (DA)" htmlFor="defaultDeskFee">
              <input
                id="defaultDeskFee"
                name="defaultDeskFee"
                type="number"
                min={0}
                step={50}
                required
                defaultValue={settings.defaultDeskFee}
                className="admin-input"
              />
            </Field>
          </div>
          <p className="text-[10px] text-muted">
            Pour modifier une wilaya précise, rendez-vous dans l&apos;onglet
            Livraison.
          </p>
        </FormSection>
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border border-line bg-cream/95 px-4 py-3 backdrop-blur">
        <p className="text-[10px] text-muted">
          Les changements sont visibles immédiatement sur la boutique.
        </p>
        <SubmitButton pending={pending}>Enregistrer les paramètres</SubmitButton>
      </div>
    </form>
  );
}
