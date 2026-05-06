import type { Internship } from '../entities/internship'
import type { Attachment } from '../value-objects/attachment'
import type { InternshipActivity } from '../value-objects/internship-activity'
import type { InternshipStatus } from '../value-objects/internship-enums'

export type InternshipAttachment = Attachment

export interface InternshipListCursor {
  readonly sortField: 'createdAt' | 'lastSubmittedAt'
  readonly sortDirection: 'asc' | 'desc'
  readonly lastValue: Date | null
  readonly lastDocId: string
}

export interface InternshipListFilter {
  readonly userId: string | undefined
  readonly opportunityId: string | undefined
  readonly status: readonly InternshipStatus[] | undefined
  readonly limit: number
  readonly sortField: 'createdAt' | 'lastSubmittedAt'
  readonly sortDirection: 'asc' | 'desc'
  readonly cursor: InternshipListCursor | undefined
}

export interface InternshipListPage {
  readonly items: readonly Internship[]
  readonly nextCursor: InternshipListCursor | null
}

export interface InternshipRepository {
  findById(id: string): Promise<Internship | null>
  findByUserIdAndOpportunityId(userId: string, opportunityId: string): Promise<Internship | null>
  list(filter: InternshipListFilter): Promise<InternshipListPage>
  listByUserId(userId: string): Promise<readonly Internship[]>
  listAttachments(internshipId: string): Promise<readonly InternshipAttachment[]>
  findAttachmentById(
    internshipId: string,
    attachmentId: string
  ): Promise<InternshipAttachment | null>
  hasAttachments(internshipId: string): Promise<boolean>
  saveAttachmentFromStorage(
    internshipId: string,
    userId: string,
    attachment: Attachment
  ): Promise<{ reflected: boolean }>
  /**
   * Atomically removes an attachment subdoc and returns the snapshot needed
   * to perform the follow-up GCS delete with `ifGenerationMatch`. The caller
   * must run this inside the same `uow.execute` block as the authorization
   * read (e.g. `findById`) so the auth decision and the write share a single
   * Firestore transaction.
   */
  deleteAttachment(
    internshipId: string,
    attachmentId: string
  ): Promise<{ filePath: string; storageGeneration: string | undefined }>
  create(internship: Internship): Promise<void>
  save(internship: Internship): Promise<void>
  addActivity(internshipId: string, activity: InternshipActivity): Promise<void>
}
