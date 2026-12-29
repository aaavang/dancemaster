import { wait } from '../core/actions'
import { perform } from '../core/perform'

/** Everyone stands still for a bar */
export const standStill = (): Promise<void> => perform([wait(2)], { title: 'Stand Still' })
