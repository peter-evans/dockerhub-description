import * as core from '@actions/core'

export async function getToken(
  username: string,
  password: string
): Promise<string> {
  const body = {
    identifier: username,
    secret: password
  }
  const response = await fetch('https://hub.docker.com/v2/auth/token', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: {'Content-Type': 'application/json'}
  })
  if (!response.ok) {
    throw new Error(
      `Unexpected response: ${response.status} ${response.statusText}`
    )
  }
  const json = await response.json()
  core.setSecret(json['access_token'])
  return json['access_token']
}

export async function updateRepositoryDescription(
  token: string,
  repository: string,
  description: string,
  fullDescription: string
): Promise<void> {
  const body = {
    full_description: fullDescription
  }
  if (description) {
    body['description'] = description
  }
  const [namespace, name, ...rest] = repository.split('/').filter(Boolean)
  if (!name || rest.length) {
    throw new Error(
      `Invalid repository '${repository}'. Expected format <namespace>/<name>.`
    )
  }
  // Unlike /v2/repositories, this endpoint accepts organization access tokens
  const url = `https://hub.docker.com/v2/namespaces/${namespace}/repositories/${name}`
  await fetch(url, {
    method: 'PATCH',
    body: JSON.stringify(body),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  }).then(res => {
    if (!res.ok) {
      throw new Error(res.statusText)
    }
  })
}
