import {type SanityDocument} from '@sanity/types'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createMockSanityClient} from '../../../../../../test/mocks/mockSanityClient'
import {type OperationArgs} from '../operations/types'
import {isLiveEditEnabled} from '../utils/isLiveEditEnabled'
import {unpublish} from './unpublish'

vi.mock('../utils/isLiveEditEnabled', () => ({isLiveEditEnabled: vi.fn()}))

beforeEach(() => {
  ;(isLiveEditEnabled as Mock).mockClear()
})

describe('unpublish', () => {
  describe('disabled', () => {
    it('returns LIVE_EDIT_ENABLED if isLiveEditEnabled', () => {
      ;(isLiveEditEnabled as Mock).mockImplementation(() => true)

      expect(
        unpublish.disabled(
          // oxlint-disable-next-line no-explicit-any
          {} as any,
        ),
      ).toBe('LIVE_EDIT_ENABLED')
    })

    it('returns NOT_PUBLISHED when version context has no published document', () => {
      ;(isLiveEditEnabled as Mock).mockImplementation(() => false)

      expect(
        unpublish.disabled({
          typeName: 'book',
          idPair: {
            publishedId: 'my-id',
            draftId: 'drafts.my-id',
            versionId: 'versions.r1.my-id',
          },
          snapshots: {
            draft: undefined,
            published: undefined,
            version: {} as SanityDocument,
          },
        } as unknown as OperationArgs),
      ).toBe('NOT_PUBLISHED')
    })

    it('returns ALREADY_UNPUBLISHED when version is marked for unpublish', () => {
      ;(isLiveEditEnabled as Mock).mockImplementation(() => false)

      expect(
        unpublish.disabled({
          typeName: 'book',
          idPair: {
            publishedId: 'my-id',
            draftId: 'drafts.my-id',
            versionId: 'versions.r1.my-id',
          },
          snapshots: {
            draft: undefined,
            published: {} as SanityDocument,
            version: {_system: {delete: true}} as SanityDocument,
          },
        } as unknown as OperationArgs),
      ).toBe('ALREADY_UNPUBLISHED')
    })

    it('returns NOT_PUBLISHED when not in version context and no published document', () => {
      ;(isLiveEditEnabled as Mock).mockImplementation(() => false)

      expect(
        unpublish.disabled({
          typeName: 'book',
          idPair: {
            publishedId: 'my-id',
            draftId: 'drafts.my-id',
          },
          snapshots: {
            draft: undefined,
            published: undefined,
          },
        } as unknown as OperationArgs),
      ).toBe('NOT_PUBLISHED')
    })

    it("otherwise the operation isn't disabled", () => {
      ;(isLiveEditEnabled as Mock).mockImplementation(() => false)

      expect(
        unpublish.disabled({
          typeName: 'book',
          idPair: {
            publishedId: 'my-id',
            draftId: 'drafts.my-id',
          },
          snapshots: {
            draft: undefined,
            published: {} as SanityDocument,
          },
        } as unknown as OperationArgs),
      ).toBe(false)
    })
  })

  describe('execute', () => {
    it('uses sanity.action.document.unpublish for draft/published context', () => {
      const client = createMockSanityClient()

      unpublish.execute({
        client,
        idPair: {
          draftId: 'drafts.my-id',
          publishedId: 'my-id',
        },
      } as unknown as OperationArgs)

      expect(client.$log).toMatchSnapshot()
    })

    it('uses sanity.action.document.version.unpublish for version context', () => {
      const client = createMockSanityClient()

      unpublish.execute({
        client,
        idPair: {
          draftId: 'drafts.my-id',
          publishedId: 'my-id',
          versionId: 'versions.r1.my-id',
        },
      } as unknown as OperationArgs)

      expect(client.$log).toMatchSnapshot()
    })
  })
})
