import {updateRepositoryDescription} from '../src/dockerhub-helper'

describe('updateRepositoryDescription', () => {
  const fetchMock = jest.fn()

  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue({ok: true})
    global.fetch = fetchMock
  })

  test.each(['org/repo', '/org/repo', 'org/repo/'])(
    'updates the repository for %p',
    async repository => {
      await updateRepositoryDescription('token', repository, '', 'readme')
      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(fetchMock.mock.calls[0][0]).toEqual(
        'https://hub.docker.com/v2/namespaces/org/repositories/repo'
      )
    }
  )

  test.each(['', 'org', 'org/', 'org/repo/extra'])(
    'rejects %p without sending a request',
    async repository => {
      await expect(
        updateRepositoryDescription('token', repository, '', 'readme')
      ).rejects.toThrow('Expected format <namespace>/<name>')
      expect(fetchMock).not.toHaveBeenCalled()
    }
  )
})
