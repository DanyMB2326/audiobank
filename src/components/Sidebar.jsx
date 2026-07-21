export default function Sidebar({ folders, selectedFolder, onSelect, onNewFolder, loading }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-head">
        <h2 className="sidebar-title">Carpetas</h2>
        <button className="btn-ghost-small" onClick={onNewFolder} title="Subir a una carpeta nueva">
          + nueva
        </button>
      </div>

      {loading && <p className="sidebar-empty">Cargando…</p>}
      {!loading && folders.length === 0 && (
        <p className="sidebar-empty">Todavía no hay carpetas. Sube tu primer audio.</p>
      )}

      <ul className="folder-list">
        {folders.map((folder, i) => (
          <li key={folder}>
            <button
              className={
                'folder-tab' + (folder === selectedFolder ? ' folder-tab-active' : '')
              }
              onClick={() => onSelect(folder)}
              style={{ '--tab-index': i % 6 }}
            >
              <span className="folder-index">{String(i + 1).padStart(2, '0')}</span>
              <span className="folder-name">{folder}</span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
