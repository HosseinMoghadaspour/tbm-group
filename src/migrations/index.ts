import * as migration_20261128_204114_initial from './20261128_204114_initial';
import * as migration_20261201_070747_website_content_admin from './20261201_070747_website_content_admin';

export const migrations = [
  {
    up: migration_20261128_204114_initial.up,
    down: migration_20261128_204114_initial.down,
    name: '20261128_204114_initial',
  },
  {
    up: migration_20261201_070747_website_content_admin.up,
    down: migration_20261201_070747_website_content_admin.down,
    name: '20261201_070747_website_content_admin'
  },
];
