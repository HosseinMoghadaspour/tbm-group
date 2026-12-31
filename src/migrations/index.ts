import * as migration_20261128_204114_initial from './20261128_204114_initial';
import * as migration_20261201_070747_website_content_admin from './20261201_070747_website_content_admin';
import * as migration_20261204_170000_smart_power_advisor from './20261204_170000_smart_power_advisor';
import * as migration_20261204_172953_website_content_admin from './20261204_172953_website_content_admin';
import * as migration_20261205_112902_website_content_admin from './20261205_112902_website_content_admin';
import * as migration_20261207_152530_website_content_admin from './20261207_152530_website_content_admin';
import * as migration_20261207_155459_website_content_admin from './20261207_155459_website_content_admin';
import * as migration_20261207_184735_website_content_admin from './20261207_184735_website_content_admin';
import * as migration_20261209_062208_advisor_scoring from './20261209_062208_advisor_scoring';
import * as migration_20261209_130006_marketing_analytics from './20261209_130006_marketing_analytics';
import * as migration_20261209_183749_marketing_newsletter from './20261209_183749_marketing_newsletter';
import * as migration_20261209_191128_videos_collection from './20261209_191128_videos_collection';
import * as migration_20261209_193759_ai_generations from './20261209_193759_ai_generations';
import * as migration_20261210_090436_product_categories from './20261210_090436_product_categories';
import * as migration_20261212_133831_telefonchi from './20261212_133831_telefonchi';
import * as migration_20261213_131916_website_content_admin from './20261213_131916_website_content_admin';
import * as migration_20261214_055125_didar_integration from './20261214_055125_didar_integration';
import * as migration_20261216_135604_social_publishing from './20261216_135604_social_publishing';
import * as migration_20261217_091000_private_content_assets_blob from './20261217_091000_private_content_assets_blob';
import * as migration_20261220_120000_social_destination_targets from './20261220_120000_social_destination_targets';
import * as migration_20261223_120000_ai_provider_setting from './20261223_120000_ai_provider_setting';
import * as migration_20261223_180000_post_editorial_profile from './20261223_180000_post_editorial_profile';
import * as migration_20261223_190000_content_automation_assets_cleanup from './20261223_190000_content_automation_assets_cleanup';
import * as migration_20261223_210000_ai_api_keys from './20261223_210000_ai_api_keys';
import * as migration_20261227_061538_website_content_admin from './20261227_061538_website_content_admin';
import * as migration_20261227_120000_video_settings from './20261227_120000_video_settings';
import * as migration_20261228_120000_heygen_voice from './20261228_120000_heygen_voice';
import * as migration_20261229_203000_media_blob_storage from './20261229_203000_media_blob_storage';
import * as migration_20261229_203220_website_content_admin from './20261229_203220_website_content_admin';
import * as migration_20261230_000000_restore_media_blob_columns from './20261230_000000_restore_media_blob_columns';
import * as migration_20261231_063546_website_content_admin from './20261231_063546_website_content_admin';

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
    name: '20261209_062208_advisor_scoring',
  },
  {
    up: migration_20261209_130006_marketing_analytics.up,
    down: migration_20261209_130006_marketing_analytics.down,
    name: '20261209_130006_marketing_analytics',
  },
  {
    up: migration_20261209_183749_marketing_newsletter.up,
    down: migration_20261209_183749_marketing_newsletter.down,
    name: '20261209_183749_marketing_newsletter',
  },
  {
    up: migration_20261209_191128_videos_collection.up,
    down: migration_20261209_191128_videos_collection.down,
    name: '20261209_191128_videos_collection',
  },
  {
    up: migration_20261209_193759_ai_generations.up,
    down: migration_20261209_193759_ai_generations.down,
    name: '20261209_193759_ai_generations',
  },
  {
    up: migration_20261210_090436_product_categories.up,
    down: migration_20261210_090436_product_categories.down,
    name: '20261210_090436_product_categories',
  },
  {
    up: migration_20261212_133831_telefonchi.up,
    down: migration_20261212_133831_telefonchi.down,
    name: '20261212_133831_telefonchi',
  },
  {
    up: migration_20261213_131916_website_content_admin.up,
    down: migration_20261213_131916_website_content_admin.down,
    name: '20261213_131916_website_content_admin',
  },
  {
    up: migration_20261214_055125_didar_integration.up,
    down: migration_20261214_055125_didar_integration.down,
    name: '20261214_055125_didar_integration',
  },
  {
    up: migration_20261216_135604_social_publishing.up,
    down: migration_20261216_135604_social_publishing.down,
    name: '20261216_135604_social_publishing',
  },
  {
    up: migration_20261217_091000_private_content_assets_blob.up,
    down: migration_20261217_091000_private_content_assets_blob.down,
    name: '20261217_091000_private_content_assets_blob',
  },
  {
    up: migration_20261220_120000_social_destination_targets.up,
    down: migration_20261220_120000_social_destination_targets.down,
    name: '20261220_120000_social_destination_targets',
  },
  {
    up: migration_20261223_120000_ai_provider_setting.up,
    down: migration_20261223_120000_ai_provider_setting.down,
    name: '20261223_120000_ai_provider_setting',
  },
  {
    up: migration_20261223_180000_post_editorial_profile.up,
    down: migration_20261223_180000_post_editorial_profile.down,
    name: '20261223_180000_post_editorial_profile',
  },
  {
    up: migration_20261223_190000_content_automation_assets_cleanup.up,
    down: migration_20261223_190000_content_automation_assets_cleanup.down,
    name: '20261223_190000_content_automation_assets_cleanup',
  },
  {
    up: migration_20261223_210000_ai_api_keys.up,
    down: migration_20261223_210000_ai_api_keys.down,
    name: '20261223_210000_ai_api_keys',
  },
  {
    up: migration_20261227_061538_website_content_admin.up,
    down: migration_20261227_061538_website_content_admin.down,
    name: '20261227_061538_website_content_admin',
  },
  {
    up: migration_20261227_120000_video_settings.up,
    down: migration_20261227_120000_video_settings.down,
    name: '20261227_120000_video_settings',
  },
  {
    up: migration_20261228_120000_heygen_voice.up,
    down: migration_20261228_120000_heygen_voice.down,
    name: '20261228_120000_heygen_voice',
  },
  {
    up: migration_20261229_203000_media_blob_storage.up,
    down: migration_20261229_203000_media_blob_storage.down,
    name: '20261229_203000_media_blob_storage',
  },
  {
    up: migration_20261229_203220_website_content_admin.up,
    down: migration_20261229_203220_website_content_admin.down,
    name: '20261229_203220_website_content_admin',
  },
  {
    up: migration_20261230_000000_restore_media_blob_columns.up,
    down: migration_20261230_000000_restore_media_blob_columns.down,
    name: '20261230_000000_restore_media_blob_columns',
  },
  {
    up: migration_20261231_063546_website_content_admin.up,
    down: migration_20261231_063546_website_content_admin.down,
    name: '20261231_063546_website_content_admin'
  },
];
