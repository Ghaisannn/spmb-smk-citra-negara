import PembayaranManager from "@/components/admin/PembayaranManager";
import { requireRole } from "@/lib/auth";
import { todayWib } from "@/lib/admin-config";
import { getSemuaBayar, ringkasBayar } from "@/lib/pembayaran-admin";

export const metadata = { title: "Pembayaran | SMK Citra Negara" };

export default async function PembayaranAdminPage() {
  await requireRole("admin");
  const { rows, batasGlobal } = await getSemuaBayar();

  return (
    <div className="mx-auto w-full max-w-[1000px]">
      <PembayaranManager
        rows={rows}
        ringkas={ringkasBayar(rows)}
        batasGlobal={batasGlobal}
        hariIni={todayWib()}
      />
    </div>
  );
}