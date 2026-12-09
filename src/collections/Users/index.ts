import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { settingsGroup } from '../adminGroups'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: { fa: 'کاربر پنل', en: 'Admin user', ar: 'مستخدم اللوحة' },
    plural: { fa: 'کاربران پنل', en: 'Admin users', ar: 'مستخدمو اللوحة' },
  },
  access: {
    admin: authenticated,
    create: authenticated,
    delete: authenticated,
    read: authenticated,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['name', 'email', 'updatedAt'],
    useAsTitle: 'name',
    group: settingsGroup,
    description: {
      fa: 'افرادی که به پنل مدیریت دسترسی دارند. برای هر کاربر یک حساب جدا بسازید و رمز عبور را در اختیار او نگه دارید.',
      en: 'People with access to this admin panel. Create one account per person.',
      ar: 'الأشخاص الذين يمكنهم الوصول إلى لوحة الإدارة. أنشئ حساباً واحداً لكل شخص.',
    },
  },
  auth: true,
  fields: [
    {
      name: 'name',
      type: 'text',
      label: { fa: 'نام و نام خانوادگی', en: 'Full name', ar: 'الاسم الكامل' },
      admin: {
        description: {
          fa: 'این نام در فهرست کاربران و کنار حساب شما نمایش داده می‌شود.',
          en: 'Shown in the users list and next to your account.',
          ar: 'يظهر في قائمة المستخدمين وبجوار حسابك.',
        },
      },
    },
  ],
  timestamps: true,
}
