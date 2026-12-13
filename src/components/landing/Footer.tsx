import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import { KONTAK, PROGRAM_RESMI, SEKOLAH } from "@/lib/spmb-info";
import Logo from "./Logo";

const quickLinks = [
  { label: "Tentang SPMB", href: "#tentang" },
  { label: "Alur Pendaftaran", href: "#alur" },
  { label: "Syarat & Berkas", href: "#persyaratan" },
  { label: "Program Keahlian", href: "#jurusan" },
  { label: "Jadwal SPMB", href: "#jadwal" },
];

export default function Footer() {
  return (
    <footer id="kontak" className="scroll-mt-24 border-t border-line bg-white">
      <Container>
        <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.3fr_1.3fr]">
          <Reveal>
            <Logo variant="footer" />
            <p className="mt-4 max-w-[300px] text-[12.5px] leading-relaxed text-muted">
              Lembaga Pendidikan Vokasi Unggulan Berwawasan Teknologi dan
              Berkarakter Akhlakul Karimah. Mencetak lulusan kompeten siap kerja
              dan berwirausaha.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-bold text-brand-700">
              <span className="size-1.5 rounded-full bg-brand-500" />
              Terakreditasi {SEKOLAH.akreditasi} (Unggul)
            </span>
          </Reveal>

          <Reveal delay={100}>
            <h4 className="text-[15px] font-bold text-ink">Tautan Cepat</h4>
            <ul className="mt-4 space-y-2.5">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="text-[12.5px] text-muted transition hover:text-brand-600">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={200}>
            <h4 className="text-[15px] font-bold text-ink">Program Keahlian</h4>
            <ul className="mt-4 space-y-2.5">
              {PROGRAM_RESMI.map((p) => (
                <li key={p.kode} className="text-[12.5px] text-muted">
                  {p.nama}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={300}>
            <h4 className="text-[15px] font-bold text-ink">Sekretariat SPMB</h4>
            <ul className="mt-4 space-y-2.5 text-[12.5px] leading-relaxed text-muted">
              <li>{SEKOLAH.alamat}</li>
              <li>WhatsApp: {KONTAK.telp}</li>
              <li>Email: {KONTAK.email}</li>
              <li>{KONTAK.jam}</li>
            </ul>
          </Reveal>
        </div>

        <div className="border-t border-line py-6 text-[11.5px] text-muted">
          <p>
            © 2026 Panitia SPMB {SEKOLAH.nama} {SEKOLAH.kota}. Hak Cipta Dilindungi
            Undang-Undang.
          </p>
        </div>
      </Container>
    </footer>
  );
}