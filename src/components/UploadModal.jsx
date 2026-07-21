import { useState } from 'react'
import { supabase, BUCKET } from '../supabase'

export default function UploadModal({ folders, defaultFolder, onClose, onUploaded }) {
  const [mode, setMode] = useState(defaultFolder ? 'existing' : folders.length ? 'existing' : 'new')
  const [existingFolder, setExistingFolder] = useState(defaultFolder || folders[0] || '')
  const [newFolder, setNewFolder] = useState('')
  const [files, setFiles] = useState([])
  const [statusByFile, setStatusByFile] = useState({})
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const targetFolder = mode === 'new' ? newFolder.trim() : existingFolder

  function handleFiles(e) {
    setFiles(Array.from(e.target.files))
  }

  async function handleUpload() {
    setError('')
    if (!targetFolder) {
      setError('Escribe o elige un nombre de carpeta.')
      return
    }
    if (files.length === 0) {
      setError('Selecciona al menos un archivo de audio.')
      return
    }
    setUploading(true)

    let hadError = false

    for (const file of files) {
      setStatusByFile((prev) => ({ ...prev, [file.name]: 'subiendo…' }))
      const path = `${targetFolder}/${file.name}`
      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, {
        upsert: false,
      })
      if (uploadError) {
        hadError = true
        setStatusByFile((prev) => ({ ...prev, [file.name]: 'error' }))
      } else {
        setStatusByFile((prev) => ({ ...prev, [file.name]: 'listo' }))
      }
    }

    setUploading(false)

    if (hadError) {
      setError('Algunos archivos no se subieron. Revisa los que dicen "error" e intenta de nuevo.')
    } else {
      onUploaded(targetFolder)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Subir audios</h3>
          <button className="btn-icon" onClick={onClose} title="Cerrar">
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="folder-choice">
            <label className="radio-line">
              <input
                type="radio"
                checked={mode === 'existing'}
                onChange={() => setMode('existing')}
                disabled={folders.length === 0}
              />
              Carpeta existente
            </label>
            <select
              value={existingFolder}
              onChange={(e) => setExistingFolder(e.target.value)}
              disabled={mode !== 'existing' || folders.length === 0}
            >
              {folders.length === 0 && <option>— no hay carpetas —</option>}
              {folders.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div className="folder-choice">
            <label className="radio-line">
              <input type="radio" checked={mode === 'new'} onChange={() => setMode('new')} />
              Carpeta nueva
            </label>
            <input
              type="text"
              placeholder="ej. Voces, Efectos, Podcast..."
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              disabled={mode !== 'new'}
            />
          </div>

          <label className="file-drop">
            <input type="file" accept="audio/*" multiple onChange={handleFiles} />
            {files.length === 0
              ? 'Elegir archivos de audio…'
              : `${files.length} archivo(s) seleccionado(s)`}
          </label>

          {files.map((f) => (
            <div key={f.name} className="progress-row">
              <span>{f.name}</span>
              <span className="upload-status">{statusByFile[f.name] || 'en espera'}</span>
            </div>
          ))}

          {error && <p className="login-error">{error}</p>}
        </div>

        <div className="modal-foot">
          <button className="btn-ghost-small" onClick={onClose} disabled={uploading}>
            Cancelar
          </button>
          <button className="btn-primary" onClick={handleUpload} disabled={uploading}>
            {uploading ? 'Subiendo…' : 'Subir'}
          </button>
        </div>
      </div>
    </div>
  )
}
