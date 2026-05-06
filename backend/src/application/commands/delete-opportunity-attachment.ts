import type { RequestActor } from '../actor'
import type { AttachmentStorage } from '../ports/attachment-storage'
import type { UnitOfWork } from '../ports/unit-of-work'
import { ForbiddenError, NotFoundError } from '../../domain/errors'

export interface DeleteOpportunityAttachmentCommand {
  readonly actor: RequestActor
  readonly opportunityId: string
  readonly attachmentId: string
}

export class DeleteOpportunityAttachmentCommandHandler {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly attachmentStorage: AttachmentStorage
  ) {}

  async handle(cmd: DeleteOpportunityAttachmentCommand): Promise<void> {
    const platformUser = cmd.actor.platformUser
    if (!platformUser) {
      throw new ForbiddenError('Caller has no platform user record.', 'no_platform_user')
    }
    if (platformUser.role !== 'coordinator') {
      throw new ForbiddenError(
        'Only coordinators may delete opportunity attachments',
        'role_restricted_action'
      )
    }

    const { filePath, storageGeneration } = await this.uow.execute(async (ctx) => {
      const opportunity = await ctx.opportunities.findById(cmd.opportunityId)
      if (!opportunity) throw new NotFoundError('Opportunity', cmd.opportunityId)
      return ctx.opportunities.deleteAttachment(cmd.opportunityId, cmd.attachmentId)
    })

    await this.attachmentStorage.deleteObject(
      filePath,
      storageGeneration !== undefined ? { ifGenerationMatch: storageGeneration } : undefined
    )
  }
}
