export interface DeleteObjectOptions {
  /**
   * GCS object generation captured when the attachment was registered.
   * Passed through as `ifGenerationMatch` so the delete is rejected (412)
   * if the object was overwritten between metadata-delete and blob-delete.
   * Closes the dual-write race against a concurrent re-upload.
   */
  readonly ifGenerationMatch?: string
}

export interface AttachmentStorage {
  createReadUrl(filePath: string, expiresAt: Date): Promise<string>
  deleteObject(filePath: string, options?: DeleteObjectOptions): Promise<void>
}
