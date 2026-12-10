export const QUICK_REPLIES = [
  {
    id: 'join-member',
    label: 'Cara gabung jadi anggota?',
    answer:
      'Kamu bisa langsung daftar gratis lewat halaman https://jadikreatif.site/gabung.\n\nAda 2 jalur pendaftaran yang tersedia:\n• **Grup Komunitas** — diskusi rutin & info kegiatan (tautan grup WhatsApp langsung muncul setelah mendaftar).\n• **Volunteer** — ikut *Kreatif Insider Program* mengerjakan proyek nyata selama 4 bulan (pendaftaran ditinjau pengurus lalu dihubungi via WhatsApp).',
  },
  {
    id: 'programs',
    label: 'Apa saja program Jadi Kreatif?',
    answer:
      'Jadi Kreatif Indonesia punya 3 program utama yang 100% gratis:\n• **Ngobrolin Ilmu Kreatif** — diskusi rutin daring di grup anggota.\n• **Kreatif Insider Program** — proyek nyata daring khusus volunteer (1 bulan per divisi didampingi mentor).\n• **Naik Level Series** — seminar, webinar, dan workshop gratis untuk umum.\n\nDetail tiap program bisa dilihat di https://jadikreatif.site/program.',
  },
  {
    id: 'partnership',
    label: 'Info kolaborasi & kemitraan',
    answer:
      'Tersedia 3 jalur kolaborasi di https://jadikreatif.site/kerja-sama:\n• **Media Partner** — barter publikasi acara di Instagram & website.\n• **Partnership** — undang tim Jadi Kreatif sebagai pemateri atau narasumber.\n• **Sponsorship** — kerja sama dua arah untuk brand dan instansi.\n\nJika ingin mendiskusikan paket sponsorship atau pengajuan khusus, ketik detail singkat kegiatanmu di kolom chat agar langsung diarahkan ke WhatsApp Admin.',
  },
  {
    id: 'media-kit',
    label: 'Minta Media Kit resmi',
    answer:
      'Proposal profil resmi (versi presentasi lanskap & versi cetak A4) serta aset logo PNG dapat diunduh langsung di https://jadikreatif.site/media-kit.\n\nUntuk permintaan liputan media, wawancara, atau aset maskot resolusi tinggi, silakan kirim email ke jadikreatifindonesia@gmail.com dengan menyertakan nama media dan tenggat tulisan.',
  },
];

export default function QuickReplies({ onSelect, disabled }) {
  return (
    <div className="flex flex-col gap-1.5 pt-1">
      <span className="text-xs font-medium text-[#475569] px-0.5">
        Pertanyaan populer:
      </span>
      <div className="flex flex-wrap gap-1.5">
        {QUICK_REPLIES.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(item)}
            className="text-left text-xs font-medium text-[#1D4ED8] bg-[#FFFFFF] hover:bg-[#EFF6FF] active:bg-[#DBEAFE] border border-[#E2E8F0] hover:border-[#BFDBFE] rounded-xl px-3 py-1.5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
