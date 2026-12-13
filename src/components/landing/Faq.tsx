"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { JADWAL } from "@/lib/spmb-info";
import Container from "@/components/ui/Container";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

const faqs = [
  {
    q: "Bagaimana cara membuat akun dan mendaftar di SPMB SMK Citra Negara?",
    a: "Klik tombol 'Daftar Sekarang' pada bagian atas halaman, lalu lengkapi formulir akun dengan nama lengkap, NIK, alamat email, nomor WhatsApp, dan kata sandi. Setelah akun terbuat, login ke portal peserta untuk melengkapi biodata, memilih program keahlian, membayar biaya pendaftaran, serta mengunggah berkas persyaratan.",
  },
  {
    q: "Apa saja dokumen yang wajib diunggah pada tahap awal?",
    a: "Dokumen wajib yang perlu disiapkan dalam format JPG, PNG, atau PDF (maksimal 2MB per file; pas foto dalam format JPG atau PNG) adalah: Kartu Keluarga (KK), Akta Kelahiran, Rapor semester 1 hingga 5, Pas Foto berlatar belakang merah/biru, dan Ijazah atau Surat Keterangan Lulus (SKL). Piagam prestasi bersifat opsional.",
  },
  {
    q: "Kapan dan bagaimana pelaksanaan tes seleksi online (CBT)?",
    a: `Tes Computer Based Test (CBT) dilaksanakan secara daring dari laptop/PC atau handphone dengan koneksi internet yang stabil, pada ${JADWAL.cbt.panjang}. Tombol Mulai Tes aktif di menu Jadwal & Tes pada akun peserta saat panitia membuka sesi ujian dan pembayaran Anda sudah lunas:: 50 soal pilihan ganda dalam waktu 120 menit.`,
  },
  {
    q: "Bagaimana cara melihat hasil kelulusan dan mendapatkan surat seleksi resmi?",
    a: `Hasil kelulusan diumumkan pada ${JADWAL.pengumuman.panjang} melalui menu Hasil Seleksi di akun peserta, disertai notifikasi. Calon siswa yang dinyatakan diterima dapat melihat dan mencetak Surat Keputusan (SK) Penerimaan dari halaman tersebut.`,
  },
];
export default function Faq() {
  // Di desain semua item terbuka, jadi default-nya semua terbuka
  const [openItems, setOpenItems] = useState<number[]>([0, 1, 2, 3]);

  const toggle = (i: number) =>
    setOpenItems((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );

  return (
    <section id="faq" className="scroll-mt-24 bg-white py-20">
      <Container>
        <Reveal>
          <SectionHeading
            label="PUSAT BANTUAN"
            title="Pertanyaan yang Sering Diajukan"
            subtitle="Temukan jawaban cepat seputar tata cara pendaftaran dan sistem seleksi online SPMB"
          />
        </Reveal>

        <div className="mx-auto mt-12 max-w-[940px] space-y-4">
          {faqs.map(({ q, a }, i) => {
            const isOpen = openItems.includes(i);
            return (
              <Reveal key={q} delay={i * 80}>
                <div className="lift rounded-2xl border border-brand-100 bg-brand-50/80">
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="text-[15px] font-bold leading-snug text-ink">
                      {q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-ink/70 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-all duration-300 ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-5 text-[13px] leading-relaxed text-muted">
                        {a}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}