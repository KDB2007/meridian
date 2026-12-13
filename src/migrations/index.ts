import * as migration_20261212_120558_initial from './20261212_120558_initial';
import * as migration_20261213_051534_badges from './20261213_051534_badges';

export const migrations = [
  {
    up: migration_20261212_120558_initial.up,
    down: migration_20261212_120558_initial.down,
    name: '20261212_120558_initial',
  },
  {
    up: migration_20261213_051534_badges.up,
    down: migration_20261213_051534_badges.down,
    name: '20261213_051534_badges'
  },
];
