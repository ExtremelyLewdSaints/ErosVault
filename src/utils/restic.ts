import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import type { EncryptionConfig, RestoreResult, ResticSnapshot } from '../renderer/lib/types'

interface ResticRun {
  code: number
  stdout: string
  stderr: string
}

export function resticBinary(): string {
  const local = path.join(process.env.HOME || '', '.local', 'bin', 'restic')
  return fs.existsSync(local) ? local : 'restic'
}

function runRestic(args: string[], repository: string, passwordFile: string): Promise<ResticRun> {
  return new Promise((resolve) => {
    const child = spawn(resticBinary(), args, {
      env: {
        ...process.env,
        RESTIC_REPOSITORY: repository,
        RESTIC_PASSWORD_FILE: passwordFile,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString()
    })
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString()
    })
    child.on('error', (err) => {
      resolve({ code: 127, stdout, stderr: err.message })
    })
    child.on('close', (code) => {
      resolve({ code: code ?? 1, stdout, stderr })
    })
  })
}

function cleanMessage(stderr: string, fallback: string): string {
  const line = stderr.trim().split('\n').filter(Boolean).slice(-3).join(' ')
  return line || fallback
}

export function validateEncryptionLayout(
  encryption: EncryptionConfig,
  sourceDir: string,
  destDir: string
): string[] {
  const errors: string[] = []
  if (!encryption.enabled) return errors
  const repository = encryption.repository.trim()
  const passwordFile = encryption.passwordFile.trim()
  if (!repository) errors.push('Encryption repository is required')
  if (!passwordFile) errors.push('Encryption password file is required')
  if (errors.length) return errors

  const repo = path.resolve(repository)
  const pass = path.resolve(passwordFile)
  const source = path.resolve(sourceDir)
  const dest = path.resolve(destDir)
  const inside = (child: string, parent: string) => child === parent || child.startsWith(parent + path.sep)

  if (inside(repo, source) || inside(repo, dest)) {
    errors.push('Encryption repository cannot be inside the source or destination')
  }
  if (inside(pass, source) || inside(pass, dest) || inside(pass, repo)) {
    errors.push('Password file cannot be inside the source, destination, or repository')
  }
  if (!fs.existsSync(pass) || !fs.statSync(pass).isFile()) {
    errors.push('Password file does not exist')
  }
  return errors
}

async function ensureRepo(repository: string, passwordFile: string): Promise<string | null> {
  const configPath = path.join(repository, 'config')
  if (fs.existsSync(configPath)) return null
  fs.mkdirSync(repository, { recursive: true })
  const init = await runRestic(['init'], repository, passwordFile)
  if (init.code !== 0) return cleanMessage(init.stderr, 'Could not create the restic repository')
  return null
}

export async function encryptDirectory(
  encryption: EncryptionConfig,
  sourceDir: string,
  destDir: string
): Promise<string | null> {
  const errors = validateEncryptionLayout(encryption, sourceDir, destDir)
  if (errors.length) return errors.join('; ')
  const repository = path.resolve(encryption.repository.trim())
  const passwordFile = path.resolve(encryption.passwordFile.trim())
  const initError = await ensureRepo(repository, passwordFile)
  if (initError) return initError
  const backup = await runRestic(
    ['backup', path.resolve(destDir), '--one-file-system', '--tag', 'erosvault'],
    repository,
    passwordFile
  )
  if (backup.code !== 0) return cleanMessage(backup.stderr, 'restic backup failed')
  return null
}

export async function listSnapshots(repository: string, passwordFile: string): Promise<ResticSnapshot[]> {
  const listed = await runRestic(['snapshots', '--json'], path.resolve(repository), path.resolve(passwordFile))
  if (listed.code !== 0) {
    throw new Error(cleanMessage(listed.stderr, 'Could not list snapshots'))
  }
  const parsed = JSON.parse(listed.stdout || '[]') as Array<Record<string, unknown>>
  if (!Array.isArray(parsed)) return []
  return parsed.map((snap) => ({
    id: String(snap.id || ''),
    shortId: String(snap.short_id || snap.shortId || ''),
    time: String(snap.time || ''),
    hostname: String(snap.hostname || ''),
    paths: Array.isArray(snap.paths) ? snap.paths.map(String) : [],
    tags: Array.isArray(snap.tags) ? snap.tags.map(String) : [],
  }))
}

export async function restoreSnapshot(
  repository: string,
  passwordFile: string,
  snapshotId: string,
  targetDir: string
): Promise<RestoreResult> {
  if (!/^[a-fA-F0-9]{8,64}$/.test(snapshotId)) {
    return { status: 'error', message: 'Snapshot id is invalid' }
  }
  const target = path.resolve(targetDir)
  const repo = path.resolve(repository)
  if (target === repo || target.startsWith(repo + path.sep) || repo.startsWith(target + path.sep)) {
    return { status: 'error', message: 'Restore target cannot overlap the repository' }
  }
  fs.mkdirSync(target, { recursive: true })
  const restored = await runRestic(['restore', snapshotId, '--target', target], repo, path.resolve(passwordFile))
  if (restored.code !== 0) {
    return { status: 'error', message: cleanMessage(restored.stderr, 'restic restore failed') }
  }
  return { status: 'complete', message: `Restored snapshot ${snapshotId.slice(0, 8)} into ${target}` }
}
