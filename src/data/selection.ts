// Node tests use the full invitation. Vite supplies only the selected record.
import { invitationFor } from './catalogue.ts'

export const wedding = invitationFor('all')
