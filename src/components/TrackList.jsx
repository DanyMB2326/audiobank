function stripExt(name) {
  return name.replace(/\.[^/.]+$/, '')
}

export default function TrackList({
  folder,
  tracks,
  loading,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onUploadHere,
}) {
  if (!folder) {
    return (
      <main className="track-panel">
        <div className="empty-state">
          <p>Elige una carpeta de la izquierda para ver sus audios.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="track-panel">
      <div className="track-panel-head">
        <div>
          <p className="eyebrow">Carpeta</p>
          <h2 className="track-panel-title">{folder}</h2>
        </div>
        <button className="btn-secondary" onClick={onUploadHere}>
          Subir audio aquí
        </button>
      </div>

      {loading && <p className="sidebar-empty">Cargando pistas…</p>}
      {!loading && tracks.length === 0 && (
        <div className="empty-state">
          <p>Esta carpeta está vacía. Sube el primer audio.</p>
        </div>
      )}

      <ol className="track-list">
        {tracks.map((track, i) => {
          const active = currentTrack?.path === track.path
          return (
            <li
              key={track.path}
              className={'track-row' + (active ? ' track-row-active' : '')}
              onClick={() => onPlayTrack(track)}
            >
              <span className="track-counter">
                {active && isPlaying ? '▸' : String(i + 1).padStart(2, '0')}
              </span>
              <span className="track-name">{stripExt(track.name)}</span>
            </li>
          )
        })}
      </ol>
    </main>
  )
}
