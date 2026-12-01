import * as migration_20261123_212047_initial_launch from './20261123_212047_initial_launch'

export const migrations = [
  {
    up: migration_20261123_212047_initial_launch.up,
    down: migration_20261123_212047_initial_launch.down,
    name: '20261123_212047_initial_launch',
  },
]
