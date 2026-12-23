import { parseScenarioPack } from '../../engine/scenarioLoader'
import characters from './characters.json'
import config from './config.json'
import decrees from './decrees.json'
import endings from './endings.json'
import memorials from './memorials.json'
import newspapers from './newspapers.json'
import nodes from './nodes.json'
import triggers from './triggers.json'

export const mingChongzhenPack = parseScenarioPack({
  config,
  characters,
  nodes,
  memorials,
  decrees,
  newspapers,
  triggers,
  endings,
})
