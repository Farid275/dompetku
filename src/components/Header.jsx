import Icon from './Icon.jsx'

const LINKS = [
  ['ringkasan', 'Ringkasan'],
  ['transaksi', 'Transaksi'],
  ['anggaran', 'Anggaran'],
]

export default function Header({ route, onAdd, onSettings }) {
  return (
    <header className="topbar">
      <div className="wrap topbar-in">
        <a className="brand" href="#/ringkasan">
          Dompetku
        </a>
        <nav className="nav" aria-label="Halaman">
          {LINKS.map(([id, label]) => (
            <a key={id} href={`#/${id}`} aria-current={route === id ? 'page' : undefined}>
              <Icon name={id} />
              <span>{label}</span>
              {route === id && <i className="nav-mark" />}
            </a>
          ))}
        </nav>
        <button type="button" className="btn primary add" onClick={onAdd}>
          <Icon name="plus" size={18} />
          <span>Catat</span>
        </button>
        <button type="button" className="icon-btn" onClick={onSettings} aria-label="Pengaturan dan data">
          <Icon name="lainnya" />
        </button>
      </div>
    </header>
  )
}
