import { CheckCircle2 } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { AdminPageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ success?: string }>;
};

export default async function AdminSettingsPage({ searchParams }: Props) {
  const { success } = await searchParams;
  const settings = await getSettings();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Configuration"
        title="Paramètres"
        description="Annonce, contacts, réseaux sociaux, pixels et référencement."
      />

      {success && (
        <div className="mb-5 flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="size-4" />
          Paramètres enregistrés.
        </div>
      )}

      <SettingsForm settings={settings} />
    </div>
  );
}
