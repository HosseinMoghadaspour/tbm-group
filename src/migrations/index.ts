import * as migration_20261128_204114_initial from './20261128_204114_initial';
import * as migration_20261201_070747_website_content_admin from './20261201_070747_website_content_admin';
import * as migration_20261204_170000_smart_power_advisor from './20261204_170000_smart_power_advisor';
import * as migration_20261204_172953_website_content_admin from './20261204_172953_website_content_admin';
import * as migration_20261205_112902_website_content_admin from './20261205_112902_website_content_admin';
import * as migration_20261207_152530_website_content_admin from './20261207_152530_website_content_admin';
import * as migration_20261207_155459_website_content_admin from './20261207_155459_website_content_admin';
import * as migration_20261207_184735_website_content_admin from './20261207_184735_website_content_admin';
import * as migration_20261209_062208_advisor_scoring from './20261209_062208_advisor_scoring';

export const migrations = [
  {
    up: migration_20261128_204114_initial.up,
    down: migration_20261128_204114_initial.down,
    name: '20261128_204114_initial',
  },
  {
    up: migration_20261201_070747_website_content_admin.up,
    down: migration_20261201_070747_website_content_admin.down,
    name: '20261201_070747_website_content_admin',
  },
  {
    up: migration_20261204_170000_smart_power_advisor.up,
    down: migration_20261204_170000_smart_power_advisor.down,
    name: '20261204_170000_smart_power_advisor',
  },
  {
    up: migration_20261204_172953_website_content_admin.up,
    down: migration_20261204_172953_website_content_admin.down,
    name: '20261204_172953_website_content_admin',
  },
  {
    up: migration_20261205_112902_website_content_admin.up,
    down: migration_20261205_112902_website_content_admin.down,
    name: '20261205_112902_website_content_admin',
  },
  {
    up: migration_20261207_152530_website_content_admin.up,
    down: migration_20261207_152530_website_content_admin.down,
    name: '20261207_152530_website_content_admin',
  },
  {
    up: migration_20261207_155459_website_content_admin.up,
    down: migration_20261207_155459_website_content_admin.down,
    name: '20261207_155459_website_content_admin',
  },
  {
    up: migration_20261207_184735_website_content_admin.up,
    down: migration_20261207_184735_website_content_admin.down,
    name: '20261207_184735_website_content_admin',
  },
  {
    up: migration_20261209_062208_advisor_scoring.up,
    down: migration_20261209_062208_advisor_scoring.down,
    name: '20261209_062208_advisor_scoring'
  },
];
