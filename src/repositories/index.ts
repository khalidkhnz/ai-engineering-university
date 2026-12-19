import type { Repositories } from './interfaces'
import { createLocalRepositories } from './local'

let instance: Repositories | undefined

/** The app-wide repositories. Swap the implementation here when a backend exists. */
export function getRepositories(): Repositories {
  instance ??= createLocalRepositories()
  return instance
}

export type { Repositories } from './interfaces'
