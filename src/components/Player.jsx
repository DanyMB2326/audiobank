function formatTime(sec) {
  if (!isFinite(sec) || sec < 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function Player({
  track,
  folder,
  isPlaying,
  currentTime,
  duration,
  volume,
  onTogglePlay,
  onSeek,
  onVolumeChange,
  onPrev,
  onNext,
}) {
  return (
    <footer className="player-bar">
      <div className="player-info">
        {track ? (
          <>
            <p className="player-track">{track.name.replace(/\.[^/.]+$/, '')}</p>
            <p className="player-folder">{folder}</p>
          </>
        ) : (
          <p className="player-folder">Selecciona un audio para reproducir</p>
        )}
      </div>

      <div className="player-center">
        <div className="player-controls">
          <button className="btn-icon" onClick={onPrev} disabled={!track} title="Anterior">
            ⏮
          </button>
          <button
            className="btn-play"
            onClick={onTogglePlay}
            disabled={!track}
            title={isPlaying ? 'Pausar' : 'Reproducir'}
          >
            {isPlaying ? '❚❚' : '▶'}
          </button>
          <button className="btn-icon" onClick={onNext} disabled={!track} title="Siguiente">
            ⏭
          </button>
        </div>
        <div className="player-seek">
          <span className="time-mono">{formatTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={currentTime}
            onChange={(e) => onSeek(Number(e.target.value))}
            disabled={!track}
          />
          <span className="time-mono">{formatTime(duration)}</span>
        </div>
      </div>

      <div className="player-volume">
        <span className="volume-icon">🔊</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
        />
      </div>
    </footer>
  )
}
