import { declareFormation } from '../core/defineMove'
import { PARTNERS_SIDE_BY_SIDE } from '../core/formationSets'
import { inParts } from '../core/parts'
import { switchWithPartner } from '../partner/switchWithPartner'
import { clapThrice } from './clapThrice'
import { ringTheBell } from './ringTheBell'
import { stampAnimation } from './stamp'

export const stampAndClap = (): Promise<void> =>
  inParts('Stamp and Clap', async (part) => {
    await part('stamp', () => stampAnimation(2))
    await part('clapThrice', () => clapThrice(2))
    await part(switchWithPartner)
    await part(switchWithPartner)
    await part('ringTheBell', () => ringTheBell(2))
    await part('clapThrice', () => clapThrice(2))
  })

declareFormation([stampAndClap], ...PARTNERS_SIDE_BY_SIDE)
