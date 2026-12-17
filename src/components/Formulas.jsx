import { Page } from "./ui";

const SECTIONS = [
  {
    id: "kombinatsiya",
    title: "Kombinatsiya va faktorial",
    items: [
      {
        label: "Faktorial",
        formula: "n! = 1 · 2 · 3 · … · n",
        note: "0! = 1. Masalan, 5! = 1 · 2 · 3 · 4 · 5 = 120.",
      },
      {
        label: "Kombinatsiya (tartib muhim emas)",
        formula: "C(n, k) = n! / (k! · (n − k)!)",
        note: "C(n, k) = C(n, n − k), C(n, 0) = C(n, n) = 1. Bu yerda 0 ≤ k ≤ n.",
      },
    ],
  },
  {
    id: "ehtimollik",
    title: "Ehtimollik qoidalari",
    items: [
      {
        label: "Asosiy chegara",
        formula: "0 ≤ P(A) ≤ 1",
        note: "Muqarrar hodisaning ehtimoli 1, mumkin bo'lmagan hodisaniki 0.",
      },
      {
        label: "Qarama-qarshi hodisa",
        formula: "P(Ā) = 1 − P(A)",
        note: "Ā — A hodisasi ro'y bermasligi.",
      },
      {
        label: "Qo'shish qoidasi",
        formula: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)",
        note: "A va B birga ro'y bermasa (mos kelmasa), P(A ∩ B) = 0 va P(A ∪ B) = P(A) + P(B).",
      },
      {
        label: "Mustaqil hodisalar",
        formula: "P(A ∩ B) = P(A) · P(B)",
        note: "Faqat A va B mustaqil bo'lganda to'g'ri. Aks holda shartli ehtimoldan foydalaning.",
      },
      {
        label: "Shartli ehtimollik",
        formula: "P(A | B) = P(A ∩ B) / P(B),   P(B) > 0",
        note: "B ro'y bergani ma'lum bo'lganda A ning ehtimoli.",
      },
      {
        label: "Bayes formulasi",
        formula: "P(A | B) = P(B | A) · P(A) / P(B)",
        note: "To'liq ehtimol: P(B) = P(B|A)·P(A) + P(B|Ā)·P(Ā).",
      },
    ],
  },
  {
    id: "statistika",
    title: "O'rtacha, median, moda, standart chetlanish",
    items: [
      {
        label: "O'rtacha qiymat",
        formula: "μ = (x_1 + x_2 + … + x_n) / n",
        note: "Barcha qiymatlar yig'indisini ularning soniga bo'ling. Namuna o'rtachasi x̄ bilan belgilanadi.",
      },
      {
        label: "Median",
        formula:
          "n toq:  Med = x_((n + 1) / 2)\nn juft:  Med = (x_(n / 2) + x_(n / 2 + 1)) / 2",
        note: "Avval qiymatlarni o'sish tartibida saralang. x_(i) — saralangan qatorning i-elementi.",
      },
      {
        label: "Moda",
        formula: "Moda = eng ko'p uchraydigan qiymat",
        note: "Bir nechta moda bo'lishi mumkin. Barcha qiymatlar bir marta uchrasa, moda yo'q.",
      },
      {
        label: "Standart chetlanish",
        formula: "σ = √[ (1/n) · Σ (x_i − μ)² ]",
        note: "Populyatsiya uchun. Tanlanma uchun maxraj n − 1 bo'ladi: s = √[ (1/(n − 1)) · Σ (x_i − x̄)² ]. σ — dispersiyaning kvadrat ildizi.",
      },
    ],
  },
  {
    id: "skalyar",
    title: "Skalyar ko'paytma",
    items: [
      {
        label: "Koordinatalar orqali",
        formula: "a · b = a_1·b_1 + a_2·b_2 + … + a_n·b_n",
        note: "Mos koordinatalarni ko'paytirib, natijalarni qo'shamiz. Natija — son.",
      },
      {
        label: "Burchak orqali",
        formula: "a · b = |a| · |b| · cos θ",
        note: "θ — vektorlar orasidagi burchak. cos θ = (a · b) / (|a| · |b|).",
      },
      {
        label: "Vektor uzunligi",
        formula: "|a| = √(a_1² + a_2² + … + a_n²)",
        note: "Nol bo'lmagan a va b uchun a · b = 0 bo'lsa, ular perpendikulyar.",
      },
    ],
  },
  {
    id: "matritsa",
    title: "Matritsa o'lchamlari",
    items: [
      {
        label: "Matritsalarni ko'paytirish",
        formula: "A (m × n) · B (n × p) = C (m × p)",
        note: "A ning ustunlari soni B ning satrlari soniga teng bo'lishi shart. Natijada A ning satrlari va B ning ustunlari soni qoladi.",
      },
      {
        label: "Natija elementi",
        formula: "C_ij = A_i1·B_1j + A_i2·B_2j + … + A_in·B_nj",
        note: "C_ij — A ning i-satri bilan B ning j-ustunining skalyar ko'paytmasi. O'lchamlar mos kelmasa, ko'paytma mavjud emas.",
      },
    ],
  },
  {
    id: "determinant",
    title: "Determinant",
    items: [
      {
        label: "2 × 2 determinant",
        formula: "det [[a, b], [c, d]] = a·d − b·c",
        note: "Asosiy diagonal ko'paytmasidan yon diagonal ko'paytmasini ayiramiz.",
      },
      {
        label: "3 × 3 determinant",
        formula:
          "det [[a, b, c], [d, e, f], [g, h, i]]\n= a(ei − fh) − b(di − fg) + c(dh − eg)",
        note: "Birinchi satr bo'yicha yoyish. Ishorlar almashinadi: +, −, +.",
      },
      {
        label: "Teskari matritsa (2 × 2)",
        formula: "A⁻¹ = (1 / det A) · [[d, −b], [−c, a]]",
        note: "Faqat det A ≠ 0 bo'lganda mavjud. det A = 0 bo'lsa, A singular va teskarilanmaydi.",
      },
    ],
  },
  {
    id: "neyron",
    title: "Sigmoid va ReLU",
    items: [
      {
        label: "Sigmoid",
        formula: "σ(z) = 1 / (1 + e^(−z))",
        note: "Natijani (0, 1) oralig'iga siqadi. σ(0) = 0,5.",
      },
      {
        label: "Sigmoid hosilasi",
        formula: "σ′(z) = σ(z) · (1 − σ(z))",
        note: "Hosilani oldindan hisoblangan σ(z) orqali topish mumkin.",
      },
      {
        label: "ReLU",
        formula: "ReLU(z) = max(0, z)",
        note: "Manfiy qiymatlarni 0 ga aylantiradi, musbatlarini o'zgarishsiz qoldiradi.",
      },
      {
        label: "ReLU hosilasi",
        formula: "ReLU′(z) = 1, agar z > 0;   0, agar z < 0",
        note: "z = 0 nuqtada hosila odatda 0 olinadi.",
      },
    ],
  },
  {
    id: "metrikalar",
    title: "Accuracy, precision, recall",
    items: [
      {
        label: "Belgilash",
        formula:
          "TP — ijobiy, to'g'ri topildi\nTN — manfiy, to'g'ri topildi\nFP — manfiy, xato ijobiy deyildi\nFN — ijobiy, xato manfiy deyildi",
        note: "TP = true positive, TN = true negative, FP = false positive, FN = false negative.",
      },
      {
        label: "Accuracy (aniqlik)",
        formula: "Accuracy = (TP + TN) / (TP + TN + FP + FN)",
        note: "Barcha javoblarning qanchasi to'g'ri. Sinflar juda tengsiz bo'lsa, yolg'on tasavvur berishi mumkin.",
      },
      {
        label: "Precision (aniqlik)",
        formula: "Precision = TP / (TP + FP)",
        note: "Ijobiy deb aytilganlarning qanchasi haqiqatan ijobiy.",
      },
      {
        label: "Recall (to'liqlik)",
        formula: "Recall = TP / (TP + FN)",
        note: "Haqiqiy ijobiy holatlarning qanchasi topilgan.",
      },
      {
        label: "F1-ball",
        formula: "F1 = 2 · Precision · Recall / (Precision + Recall)",
        note: "Precision va recall o'rtasidagi muvozanat. Maxraj 0 bo'lsa, ko'rsatkich 0 olinadi.",
      },
    ],
  },
  {
    id: "gradient",
    title: "Gradient descent",
    items: [
      {
        label: "Asosiy yangilanish",
        formula: "θ ← θ − α · ∇J(θ)",
        note: "θ — parametrlar, α — o'rganish qadami (learning rate), ∇J(θ) — xatolik funksiyasining gradienti. Qadamlar yetarli kichrayguncha takrorlanadi.",
      },
      {
        label: "Bitta parametr uchun",
        formula: "θ ← θ − α · J′(θ)",
        note: "Gradient pasayish yo'nalishini ko'rsatadi. Juda kichik α o'rganishni sekinlashtiradi, juda katta α esa tebranish yoki uzoqlashishga olib keladi.",
      },
    ],
  },
];

export default function Formulas() {
  return (
    <Page>
      <header>
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-pen">
          Tez eslatma
        </p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight">
          Formulalar varag'i
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-ink/80">
          IOAI saralashida kerak bo'ladigan asosiy formulalar qisqa izohlar
          bilan.
        </p>
      </header>

      <div className="mt-6 space-y-4">
        {SECTIONS.map((section, index) => (
          <section
            key={section.id}
            aria-labelledby={`formula-${section.id}`}
            className="card p-4 sm:p-6"
          >
            <h2
              id={`formula-${section.id}`}
              className="text-lg font-extrabold leading-snug sm:text-xl"
            >
              <span className="text-pen">{index + 1}.</span> {section.title}
            </h2>

            <div className="mt-3 space-y-3">
              {section.items.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-ink/10 bg-paper/75 p-3.5 sm:p-4"
                >
                  <h3 className="text-sm font-bold text-ink/75">{item.label}</h3>
                  <code className="code-block mt-1.5 block whitespace-pre-wrap break-words text-[0.95rem] font-semibold leading-relaxed text-ink">
                    {item.formula}
                  </code>
                  <p className="mt-2 text-sm leading-relaxed text-ink/75">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Page>
  );
}
