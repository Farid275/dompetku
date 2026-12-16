import { Component } from 'react'

/** Kalau berkas grafik gagal dimuat, cukup grafiknya yang hilang, bukan seluruh halaman. */
export default class ChartBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="pace-wait">
        <p className="empty">
          Grafiknya gagal dimuat. Catatanmu tetap aman.{' '}
          <button type="button" className="link" onClick={() => window.location.reload()}>
            Muat ulang
          </button>
        </p>
      </div>
    )
  }
}
