import { useState } from 'react'
import { Layout } from '@/components/Layout'
import { getElectronAPI } from '@/lib/electron-mock'
import type { ResticSnapshot, RestoreResult } from '@/lib/types'

export default function RestorePage() {
  const [repository, setRepository] = useState('')
  const [passwordFile, setPasswordFile] = useState('')
  const [targetDir, setTargetDir] = useState('')
  const [snapshots, setSnapshots] = useState<ResticSnapshot[]>([])
  const [snapshotId, setSnapshotId] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<RestoreResult | null>(null)

  const loadSnapshots = async () => {
    setBusy(true)
    setResult(null)
    try {
      const api = getElectronAPI()
      const listed = await api.vault.snapshots(repository, passwordFile)
      setSnapshots(listed)
      setSnapshotId(listed[0]?.id ?? '')
      if (listed.length === 0) {
        setResult({ status: 'error', message: 'No snapshots in this repository yet' })
      }
    } catch (err) {
      setSnapshots([])
      setSnapshotId('')
      setResult({ status: 'error', message: err instanceof Error ? err.message : 'Could not list snapshots' })
    } finally {
      setBusy(false)
    }
  }

  const restore = async () => {
    setBusy(true)
    setResult(null)
    try {
      const api = getElectronAPI()
      const restored = await api.vault.restore({ repository, passwordFile, snapshotId, targetDir })
      setResult(restored)
    } catch (err) {
      setResult({ status: 'error', message: err instanceof Error ? err.message : 'Restore failed' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Layout>
      <div className="ev-panel p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-white">Restore an encrypted snapshot</h2>
          <p className="text-sm ev-muted mt-1">
            Decryption uses the password file. The passphrase is not typed here and is not stored by ErosVault.
          </p>
        </div>

        <div>
          <label className="ev-label">Repository</label>
          <input
            type="text"
            value={repository}
            onChange={(e) => setRepository(e.target.value)}
            placeholder="/mnt/backup-encrypted"
            className="ev-input font-mono"
          />
        </div>

        <div>
          <label className="ev-label">Password file</label>
          <input
            type="text"
            value={passwordFile}
            onChange={(e) => setPasswordFile(e.target.value)}
            placeholder="/home/user/.config/erosvault/repo.pass"
            className="ev-input font-mono"
          />
        </div>

        <button
          type="button"
          onClick={loadSnapshots}
          disabled={busy || !repository || !passwordFile}
          className="ev-btn-secondary"
        >
          {busy ? 'Working...' : 'Load snapshots'}
        </button>

        {snapshots.length > 0 && (
          <div>
            <label className="ev-label">Snapshot</label>
            <select
              value={snapshotId}
              onChange={(e) => setSnapshotId(e.target.value)}
              className="ev-input font-mono"
            >
              {snapshots.map((snap) => (
                <option key={snap.id} value={snap.id}>
                  {snap.shortId || snap.id.slice(0, 8)} · {snap.time} · {snap.paths.join(', ') || 'no paths'}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="ev-label">Restore into</label>
          <input
            type="text"
            value={targetDir}
            onChange={(e) => setTargetDir(e.target.value)}
            placeholder="/mnt/restore"
            className="ev-input font-mono"
          />
          <p className="text-xs ev-muted mt-2">
            Files already in that directory can be overwritten. Do not choose the repository itself.
          </p>
        </div>

        <button
          type="button"
          onClick={restore}
          disabled={busy || !snapshotId || !targetDir}
          className="ev-btn-primary"
        >
          Restore snapshot
        </button>

        {result && (
          <p className={`text-sm ${result.status === 'complete' ? 'text-emerald-400' : 'text-rose-soft'}`}>
            {result.message}
          </p>
        )}
      </div>
    </Layout>
  )
}
