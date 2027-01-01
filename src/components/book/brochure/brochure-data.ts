export const BROCHURE_PRINT_CSS = `
  .print-sheet { display: none; }
  @page { size: A4 portrait; margin: 0; }
  @media print {
    html, body {
      height: auto !important; min-height: 0 !important; margin: 0 !important;
      padding: 0 !important; background: #fff !important; overflow: visible !important;
    }
    body > :not(.print-sheet) { display: none !important; }
    .print-sheet, .print-sheet * { visibility: visible !important; }
    .print-sheet {
      display: block !important; position: static !important;
      width: 210mm !important; height: 297mm !important; margin: 0 !important; background: #fff !important;
    }
    .bro-page {
      width: 210mm; height: 297mm; box-sizing: border-box; padding: 0; background: #fff;
      overflow: hidden; display: flex; flex-direction: column; color: #1f2937;
      print-color-adjust: exact; -webkit-print-color-adjust: exact;
    }
    .bro-controls { display: none !important; }
    .print-sheet .bro-hero {
      display: flex !important; align-items: center; justify-content: space-between; gap: 5mm;
      padding: 6.5mm 9mm; background: linear-gradient(135deg, #064e3b 0%, #047857 58%, #0f766e 100%);
      color: #fff; print-color-adjust: exact; -webkit-print-color-adjust: exact;
    }
    .bro-hero-brand { display: flex; align-items: center; gap: 4.5mm; min-width: 0; }
    .bro-logo-box {
      width: 22mm; height: 22mm; border-radius: 4mm; background: #fff; padding: 1.6mm;
      box-sizing: border-box; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
      print-color-adjust: exact; -webkit-print-color-adjust: exact;
    }
    .bro-logo-box img { width: 100%; height: 100%; object-fit: contain; display: block; border-radius: 2.5mm; }
    .bro-title { font-size: 20pt; font-weight: 800; line-height: 1.3; margin: 0; color: #fff; }
    .bro-subtitle { font-size: 10.5pt; font-weight: 600; margin: 1.2mm 0 0; color: #d1fae5; }
    .bro-book-tag {
      display: inline-block; margin-top: 2mm; padding: 0.8mm 2.8mm; border-radius: 2mm;
      background: rgba(255,255,255,0.16); border: 0.3mm solid rgba(255,255,255,0.28);
      font-size: 8.8pt; font-weight: 700; color: #fff;
    }
    .bro-hero-code {
      display: flex; flex-direction: column; align-items: center; gap: 1mm; flex-shrink: 0;
      padding: 2.6mm 4.5mm; border-radius: 3mm; background: #fff; color: #065f46;
      print-color-adjust: exact; -webkit-print-color-adjust: exact;
    }
    .bro-hero-code-lbl { font-size: 8pt; font-weight: 700; color: #047857; letter-spacing: 0; }
    .bro-hero-code-num {
      direction: ltr; unicode-bidi: isolate; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15.5pt; font-weight: 800; letter-spacing: 0.35mm; color: #064e3b;
    }
    .bro-teacher-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 4mm;
      padding: 2.8mm 9mm; background: #ecfdf5; border-bottom: 0.4mm solid #a7f3d0;
      font-size: 9.5pt; font-weight: 700; color: #065f46;
      print-color-adjust: exact; -webkit-print-color-adjust: exact;
    }
    .bro-body {
      flex: 1; display: grid; grid-template-columns: 1.12fr 1.03fr 0.85fr;
      gap: 0; padding: 6.5mm 9mm 5mm; box-sizing: border-box;
    }
    .bro-col { padding: 0 4.5mm; display: flex; flex-direction: column; gap: 3.4mm; min-width: 0; }
    .bro-col + .bro-col { border-right: 0.35mm solid #e5e7eb; }
    .bro-col:first-child { padding-right: 0; }
    .bro-col:last-child { padding-left: 0; }
    .bro-col-title {
      display: flex; align-items: center; gap: 2mm; font-size: 12.2pt; font-weight: 800;
      color: #047857; margin: 0 0 1mm;
    }
    .bro-col-title .bar { width: 1.4mm; height: 4.5mm; border-radius: 1mm; background: #f59e0b; flex-shrink: 0; }
    .bro-item {
      display: flex; align-items: flex-start; gap: 2.4mm; font-size: 9.5pt;
      font-weight: 600; line-height: 1.72; color: #374151; margin: 0;
    }
    .bro-item .tick {
      width: 4.4mm; height: 4.4mm; margin-top: 1.1mm; border-radius: 1.2mm;
      background: #d1fae5; color: #047857; display: flex; align-items: center;
      justify-content: center; flex-shrink: 0;
    }
    .bro-step {
      display: flex; align-items: flex-start; gap: 2.5mm; padding: 2.6mm 3mm;
      border: 0.35mm solid #d1fae5; border-radius: 2.5mm; background: #f0fdf9;
    }
    .bro-step .num {
      width: 5.2mm; height: 5.2mm; border-radius: 1.5mm; background: #047857; color: #fff;
      font-size: 9pt; font-weight: 800; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .bro-step .t { font-size: 9.4pt; font-weight: 800; color: #065f46; line-height: 1.5; margin: 0; }
    .bro-step .d { font-size: 8.2pt; font-weight: 600; color: #4b5563; line-height: 1.58; margin: 0.5mm 0 0; }
    .bro-install {
      padding: 3.2mm 3.5mm; border: 0.35mm solid #fde68a; border-radius: 2.5mm; background: #fffbeb;
      font-size: 8.6pt; font-weight: 600; line-height: 1.85; color: #374151;
    }
    .bro-install b { color: #92400e; }
    .bro-ltr {
      direction: ltr; unicode-bidi: isolate; font-family: ui-sans-serif, "Segoe UI", Arial, sans-serif;
      font-weight: 700; color: #111827;
    }
    .bro-qr-band {
      margin: 0 9mm 5.5mm; padding: 5mm 6mm; border: 0.5mm solid #a7f3d0; border-radius: 4mm;
      background: #f8fafc; display: flex; align-items: center; justify-content: space-between; gap: 6mm;
      print-color-adjust: exact; -webkit-print-color-adjust: exact;
    }
    .bro-qr-copy { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2.5mm; }
    .bro-qr-title { font-size: 13pt; font-weight: 800; color: #064e3b; margin: 0; }
    .bro-qr-desc { font-size: 9.3pt; font-weight: 600; line-height: 1.7; color: #374151; margin: 0; }
    .bro-qr-code-row {
      display: flex; align-items: center; gap: 3mm; padding: 2.2mm 3.5mm;
      border: 0.45mm dashed #059669; border-radius: 2.5mm; background: #ecfdf5; width: fit-content;
    }
    .bro-qr-code-row .lbl { font-size: 8.8pt; font-weight: 700; color: #065f46; }
    .bro-qr-code-row .val {
      direction: ltr; unicode-bidi: isolate; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 14.5pt; font-weight: 800; letter-spacing: 0.35mm; color: #047857;
    }
    .bro-url-row { font-size: 8.4pt; font-weight: 700; color: #4b5563; margin: 0; }
    .bro-url-val {
      display: block; margin-top: 0.8mm; direction: ltr; unicode-bidi: isolate; text-align: left;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 8.2pt;
      color: #0f766e; font-weight: 700; word-break: break-all;
    }
    .bro-qr-frame {
      width: 46mm; height: 46mm; padding: 2mm; box-sizing: border-box; flex-shrink: 0;
      background: #fff; border: 0.45mm solid #cbd5e1; border-radius: 3mm;
      display: flex; align-items: center; justify-content: center;
    }
    .bro-qr-frame svg { width: 100%; height: 100%; display: block; }
    .print-sheet .bro-foot {
      border-top: 0.5mm solid #d1fae5; background: #f0fdf9; padding: 3.4mm 9mm;
      display: flex !important; align-items: center; justify-content: space-between; gap: 4mm;
      font-size: 8.8pt; font-weight: 700; color: #047857;
    }
    .bro-foot .en {
      direction: ltr; unicode-bidi: isolate; font-family: ui-sans-serif, "Segoe UI", Arial, sans-serif;
      font-weight: 700; color: #0f766e;
    }
  }
`;

export const BROCHURE_REASONS: readonly string[] = [
  "کاملاً رایگان و بدون تبلیغ — مناسب محیط مدرسه و بدون بنر مزاحم",
  "پوشش کامل ۱۱ کتاب: پایه‌های ۷ تا ۱۲، ۱۰۰۰ کالوکیشن و داستان‌های Steps",
  "واژگان صوتی، فلش‌کارت چاپی، آزمون، بازی و دستیار هوشمند در هر درس",
  "کارکرد آفلاین روی گوشی و تبلت — حتی با اینترنت ضعیف کلاس درس",
];

export const BROCHURE_TEACHER_STEPS = [
  {
    num: "۱",
    title: "ساخت کلاس مجازی",
    desc: "در بخش «کلاس» بدون نیاز به ایمیل، کلاس رایگان بسازید و کد ۶رقمی بگیرید",
  },
  {
    num: "۲",
    title: "اسکن QR یا ورود با کد",
    desc: "این پوستر را در کلاس نصب کنید تا دانش‌آموزان با دوربین گوشی مستقیم عضو شوند",
  },
  {
    num: "۳",
    title: "تکلیف و آزمون زنده",
    desc: "تکلیف با مهلت تعیین کنید، آزمون زنده برگزار کنید و پیشرفت همه را ببینید",
  },
] as const;

/** دکمهٔ چاپ از event handler — دو فریم صبر تا layout شیت بنشیند */
export function triggerBrochurePrint(): void {
  requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
}
