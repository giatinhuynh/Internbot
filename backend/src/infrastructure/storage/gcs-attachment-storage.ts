import { randomUUID } from 'node:crypto'
import type {
  AttachmentStorage,
  DeleteObjectOptions,
} from '../../application/ports/attachment-storage'
import { adminStorage } from '../config/firebase-admin'

export class GcsAttachmentStorage implements AttachmentStorage {
  async createReadUrl(filePath: string, expiresAt: Date): Promise<string> {
    if (process.env.FIREBASE_STORAGE_EMULATOR_HOST) {
      return emulatorDownloadUrl(filePath, expiresAt)
    }

    const [url] = await adminStorage.bucket().file(filePath).getSignedUrl({
      version: 'v4',
      action: 'read',
      expires: expiresAt,
    })
    return url
  }

  async deleteObject(filePath: string, options: DeleteObjectOptions = {}): Promise<void> {
    const ifGenerationMatch = options.ifGenerationMatch
    try {
      await adminStorage
        .bucket()
        .file(filePath)
        .delete({
          ignoreNotFound: true,
          ...(ifGenerationMatch !== undefined ? { ifGenerationMatch } : {}),
        })
    } catch (err) {
      // 412 Precondition Failed means the object was overwritten between when
      // we captured the generation and when we issued the delete — i.e. a
      // concurrent re-upload won. Swallow: the new object has its own fresh
      // metadata row created by the storage trigger, leave it alone.
      if (isPreconditionFailed(err)) return
      throw err
    }
  }
}

function isPreconditionFailed(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const code = (err as { code?: unknown }).code
  return code === 412
}

function emulatorDownloadUrl(filePath: string, expiresAt: Date): string {
  const host = process.env.FIREBASE_STORAGE_EMULATOR_HOST ?? 'localhost:9199'
  const bucketName = adminStorage.bucket().name
  const encodedBucket = encodeURIComponent(bucketName)
  const encodedPath = encodeURIComponent(filePath)
  return `http://${host}/v0/b/${encodedBucket}/o/${encodedPath}?alt=media&expires=${expiresAt.getTime()}&nonce=${randomUUID()}`
}

export const gcsAttachmentStorage = new GcsAttachmentStorage()
