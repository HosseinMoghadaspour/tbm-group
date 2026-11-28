import * as migration_20261128_204114_initial from './20261128_204114_initial';

export const migrations = [
  {
    up: migration_20261128_204114_initial.up,
    down: migration_20261128_204114_initial.down,
    name: '20261128_204114_initial'
  },
];
