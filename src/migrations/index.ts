import * as migration_20261128_204114_initial from './20261128_204114_initial';
import * as migration_20261201_070747_website_content_admin from './20261201_070747_website_content_admin';
import * as migration_20261204_170000_smart_power_advisor from './20261204_170000_smart_power_advisor';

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
  {
    up: migration_20261204_170000_smart_power_advisor.up,
    down: migration_20261204_170000_smart_power_advisor.down,
    name: '20261204_170000_smart_power_advisor',
  },
];
