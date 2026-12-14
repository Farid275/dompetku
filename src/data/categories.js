export const CATEGORIES = {
  income: [
    { id: 'gaji', label: 'Gaji', color: '#0f766e' },
    { id: 'freelance', label: 'Freelance', color: '#0891b2' },
    { id: 'investasi', label: 'Investasi', color: '#4f46e5' },
    { id: 'lainnya-masuk', label: 'Lainnya', color: '#64748b' },
  ],
  expense: [
    { id: 'makan', label: 'Makan & Minum', color: '#ea580c' },
    { id: 'transport', label: 'Transportasi', color: '#2563eb' },
    { id: 'belanja', label: 'Belanja', color: '#db2777' },
    { id: 'tagihan', label: 'Tagihan', color: '#7c3aed' },
    { id: 'hiburan', label: 'Hiburan', color: '#ca8a04' },
    { id: 'kesehatan', label: 'Kesehatan', color: '#16a34a' },
    { id: 'pendidikan', label: 'Pendidikan', color: '#0d9488' },
    { id: 'lainnya-keluar', label: 'Lainnya', color: '#64748b' },
  ],
}

const ALL = [...CATEGORIES.income, ...CATEGORIES.expense]

export function getCategory(id) {
  return ALL.find((c) => c.id === id) ?? { id, label: id, color: '#64748b' }
}
