import { useEffect, useRef, useState } from 'react'
import { supabase, BUCKET } from './supabase'
import Login from './components/Login'
import Sidebar from './components/Sidebar'
import TrackList from './components/TrackList'
import Player from './components/Player'
import UploadModal from './components/UploadModal'

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = cargando, null = sin sesión
  const [folders, setFolders] = useState([])
  const [foldersLoading, setFoldersLoading] = useState(true)
  const [selectedFolder, setSelectedFolder] = useState(null)
  const [tracks, setTracks] = useState([])
  const [tracksLoading, setTracksLoading] = useState(false)

  const [currentTrack, setCurrentTrack] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.9)

  const [showUpload, setShowUpload] = useState(false)

  const audioRef = useRef(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) loadFolders()
  }, [session])

  useEffect(() => {
    if (selectedFolder) loadTracks(selectedFolder)
  }, [selectedFolder])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  async function loadFolders() {
    setFoldersLoading(true)
    try {
      const { data, error } = await supabase.storage.from(BUCKET).list('', {
        limit: 200,
        sortBy: { column: 'name', order: 'asc' },
      })
      if (error) throw error
      // Las carpetas aparecen como entradas sin id (no son archivos reales).
      const names = (data || []).filter((entry) => entry.id === null).map((entry) => entry.name)
      setFolders(names)
    } finally {
      setFoldersLoading(false)
    }
  }

  async function loadTracks(folder) {
    setTracksLoading(true)
    try {
      const { data, error } = await supabase.storage.from(BUCKET).list(folder, {
        limit: 500,
        sortBy: { column: 'name', order: 'asc' },
      })
      if (error) throw error
      const files = (data || []).filter((entry) => entry.id !== null)
      const items = await Promise.all(
        files.map(async (file) => {
          const path = `${folder}/${file.name}`
          const { data: signed } = await supabase.storage
            .from(BUCKET)
            .createSignedUrl(path, 3600)
          return { name: file.name, path, url: signed?.signedUrl }
        })
      )
      setTracks(items.filter((t) => t.url))
    } finally {
      setTracksLoading(false)
    }
  }

  function playTrack(track) {
    if (currentTrack?.path === track.path) {
      togglePlay()
      return
    }
    setCurrentTrack(track)
    setIsPlaying(true)
  }

  useEffect(() => {
    if (currentTrack && audioRef.current) {
      audioRef.current.src = currentTrack.url
      audioRef.current.play()
    }
  }, [currentTrack])

  function togglePlay() {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  function seek(time) {
    if (audioRef.current) audioRef.current.currentTime = time
    setCurrentTime(time)
  }

  function stepTrack(dir) {
    if (!currentTrack) return
    const idx = tracks.findIndex((t) => t.path === currentTrack.path)
    const nextIdx = idx + dir
    if (nextIdx >= 0 && nextIdx < tracks.length) {
      playTrack(tracks[nextIdx])
    }
  }

  function handleUploaded(folder) {
    setShowUpload(false)
    loadFolders().then(() => {
      setSelectedFolder(folder)
      loadTracks(folder)
    })
  }

  if (session === undefined) {
    return <div className="loading-screen">Cargando…</div>
  }

  if (!session) {
    return <Login />
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <span className="topbar-mark">Archivo</span>
        <button className="btn-ghost-small" onClick={() => supabase.auth.signOut()}>
          Cerrar sesión
        </button>
      </header>

      <div className="app-body">
        <Sidebar
          folders={folders}
          selectedFolder={selectedFolder}
          onSelect={setSelectedFolder}
          onNewFolder={() => setShowUpload(true)}
          loading={foldersLoading}
        />
        <TrackList
          folder={selectedFolder}
          tracks={tracks}
          loading={tracksLoading}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlayTrack={playTrack}
          onUploadHere={() => setShowUpload(true)}
        />
      </div>

      <Player
        track={currentTrack}
        folder={selectedFolder}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        onTogglePlay={togglePlay}
        onSeek={seek}
        onVolumeChange={setVolume}
        onPrev={() => stepTrack(-1)}
        onNext={() => stepTrack(1)}
      />

      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.target.duration)}
        onEnded={() => stepTrack(1)}
      />

      {showUpload && (
        <UploadModal
          folders={folders}
          defaultFolder={selectedFolder}
          onClose={() => setShowUpload(false)}
          onUploaded={handleUploaded}
        />
      )}
    </div>
  )
}
