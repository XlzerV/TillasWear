import { CheckCircle2, Truck } from "lucide-react";
import { getDeliveryFees } from "@/lib/store";
import { getWilayaName } from "@/lib/algeria";
import { AdminPageHeader } from "@/components/admin/ui";
import { saveDeliveryFees } from "../actions";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ success?: string }>;
};

export default async function AdminDeliveryPage({ searchParams }: Props) {
  const { success } = await searchParams;
  const fees = await getDeliveryFees();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Configuration"
        title="Frais de livraison"
        description="Définissez les tarifs par wilaya pour la livraison à domicile et au bureau. Un montant de 0 rend la livraison gratuite."
      />

      {success && (
        <div className="mb-5 flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="size-4" />
          Frais de livraison enregistrés.
        </div>
      )}

      <form action={saveDeliveryFees}>
        <div className="admin-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-cream-deep/30 px-4 py-3">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              <Truck className="size-3.5" />
              {fees.length} wilayas
            </p>
            <p className="text-[10px] text-muted">
              Montants en dinars algériens (DA).
            </p>
          </div>

          <div className="max-h-[65vh] overflow-auto">
            <table className="w-full min-w-[640px] text-left text-[11px]">
              <thead className="sticky top-0 z-10 border-b border-line bg-cream text-[9px] uppercase tracking-[0.1em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Wilaya</th>
                  <th className="px-4 py-3 font-medium">Domicile (DA)</th>
                  <th className="px-4 py-3 font-medium">Bureau (DA)</th>
                  <th className="px-4 py-3 text-center font-medium">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {fees.map((fee) => (
                  <tr key={fee.wilayaCode} className="hover:bg-cream-deep/15">
                    <td className="px-4 py-2">
                      <span className="inline-flex items-center gap-2">
                        <span className="grid size-6 place-items-center bg-ink text-[9px] font-semibold text-cream">
                          {String(fee.wilayaCode).padStart(2, "0")}
                        </span>
                        <span className="font-medium">
                          {getWilayaName(fee.wilayaCode)}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        name={`home-${fee.wilayaCode}`}
                        min={0}
                        step={50}
                        defaultValue={fee.homeFee}
                        aria-label={`Frais domicile ${getWilayaName(fee.wilayaCode)}`}
                        className="admin-input max-w-32 !py-1.5"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        name={`desk-${fee.wilayaCode}`}
                        min={0}
                        step={50}
                        defaultValue={fee.deskFee}
                        aria-label={`Frais bureau ${getWilayaName(fee.wilayaCode)}`}
                        className="admin-input max-w-32 !py-1.5"
                      />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input
                        type="checkbox"
                        name={`active-${fee.wilayaCode}`}
                        defaultChecked={fee.active}
                        aria-label={`Livraison active ${getWilayaName(fee.wilayaCode)}`}
                        className="size-4 accent-[#0b0b0b]"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="sticky bottom-0 mt-4 flex flex-wrap items-center justify-between gap-3 border border-line bg-cream/95 px-4 py-3 backdrop-blur">
          <p className="text-[10px] text-muted">
            Les modifications s&apos;appliquent immédiatement au checkout.
          </p>
          <button type="submit" className="btn btn-solid !min-h-10 !py-2.5">
            Enregistrer les frais
          </button>
        </div>
      </form>
    </div>
  );
}
