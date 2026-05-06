import type { RequestActor } from '../actor'
import type { AttachmentStorage } from '../ports/attachment-storage'
import type { UnitOfWork } from '../ports/unit-of-work'
import { ConflictError, ForbiddenError, NotFoundError } from '../../domain/errors'
import type { InternshipStatus } from '../../domain/value-objects/internship-enums'

export interface DeleteInternshipAttachmentCommand {
  readonly actor: RequestActor
  readonly internshipId: string
  readonly attachmentId: string
}

const DELETABLE_STATUSES: ReadonlySet<InternshipStatus> = new Set([
  'applied',
  'offer_changes_requested',
])

export class DeleteInternshipAttachmentCommandHandler {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly attachmentStorage: AttachmentStorage
  ) {}

  async handle(cmd: DeleteInternshipAttachmentCommand): Promise<void> {
    const platformUser = cmd.actor.platformUser
    if (!platformUser) {
      throw new ForbiddenError('Caller has no platform user record.', 'no_platform_user')
    }
    if (platformUser.role !== 'student') {
      throw new ForbiddenError(
        'Only the owning student may delete internship attachments',
        'role_restricted_action'
      )
    }

    const { filePath, storageGeneration } = await this.uow.execute(async (ctx) => {
      const internship = await ctx.internships.findById(cmd.internshipId)
      if (!internship) throw new NotFoundError('Internship', cmd.internshipId)
      if (internship.userId !== platformUser.id) {
        throw new ForbiddenError(
          'Students may only delete their own attachments',
          'student_not_owner'
        )
      }
      if (!DELETABLE_STATUSES.has(internship.status)) {
        throw new ConflictError(
          'Attachments are locked once the offer is under review or finalised',
          'attachment_locked_in_status'
        )
      }
      return ctx.internships.deleteAttachment(cmd.internshipId, cmd.attachmentId)
    })

    // Backend metadata is gone — list/get queries can no longer return this
    // attachment. Best-effort GCS delete with `ifGenerationMatch` so a
    // concurrent re-upload to the same path (preserved generation differs) is
    // not destroyed; that case surfaces inside the GCS adapter as a swallowed
    // 412 and the new file's metadata is reflected by the storage trigger.
    await this.attachmentStorage.deleteObject(
      filePath,
      storageGeneration !== undefined ? { ifGenerationMatch: storageGeneration } : undefined
    )
  }
}
