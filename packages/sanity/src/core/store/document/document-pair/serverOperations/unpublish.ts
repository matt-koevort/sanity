import {type SanityDocumentLike} from '@sanity/types'

import {type OperationImpl} from '../operations/types'
import {actionsApiClient} from '../utils/actionsApiClient'
import {isLiveEditEnabled} from '../utils/isLiveEditEnabled'

type DisabledReason = 'LIVE_EDIT_ENABLED' | 'NOT_PUBLISHED' | 'ALREADY_UNPUBLISHED'

export const unpublish: OperationImpl<[], DisabledReason> = {
  disabled: ({schema, snapshots, typeName, idPair}) => {
    if (isLiveEditEnabled(schema, typeName)) {
      return 'LIVE_EDIT_ENABLED'
    }

    if (idPair.versionId) {
      if (!snapshots.published) {
        return 'NOT_PUBLISHED'
      }
      if ((snapshots.version as SanityDocumentLike | null | undefined)?._system?.delete === true) {
        return 'ALREADY_UNPUBLISHED'
      }
      return false
    }

    return snapshots.published ? false : 'NOT_PUBLISHED'
  },
  execute: ({client, idPair}) => {
    if (idPair.versionId) {
      return actionsApiClient(client, idPair).observable.action(
        {
          actionType: 'sanity.action.document.version.unpublish',
          versionId: idPair.versionId,
          publishedId: idPair.publishedId,
        },
        {
          tag: 'document.unpublish',
          skipCrossDatasetReferenceValidation: true,
        },
      )
    }

    return actionsApiClient(client, idPair).observable.action(
      {
        // This operation is run when "unpublish anyway" is clicked
        actionType: 'sanity.action.document.unpublish',
        draftId: idPair.draftId,
        publishedId: idPair.publishedId,
      },
      {
        tag: 'document.unpublish',
        // this disables referential integrity for cross-dataset references. we
        // have this set because we warn against unpublishes in the `ConfirmDeleteDialog`
        // UI.
        skipCrossDatasetReferenceValidation: true,
      },
    )
  },
}
