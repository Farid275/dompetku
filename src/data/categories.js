export const CATEGORIES = {
  expense: [
    { id: 'makan', label: 'Makan & minum' },
    { id: 'transport', label: 'Transportasi' },
    { id: 'belanja', label: 'Belanja' },
    { id: 'tagihan', label: 'Tagihan' },
    { id: 'hiburan', label: 'Hiburan' },
    { id: 'kesehatan', label: 'Kesehatan' },
    { id: 'pendidikan', label: 'Pendidikan' },
    { id: 'lainnya-keluar', label: 'Lainnya' },
  ],
  income: [
    { id: 'gaji', label: 'Gaji' },
    { id: 'freelance', label: 'Freelance' },
    { id: 'investasi', label: 'Investasi' },
    { id: 'lainnya-masuk', label: 'Lainnya' },
  ],
}

const BY_ID = new Map([...CATEGORIES.expense, ...CATEGORIES.income].map((c) => [c.id, c]))

export function getCategory(id) {
  return BY_ID.get(id) ?? { id, label: id }
}
