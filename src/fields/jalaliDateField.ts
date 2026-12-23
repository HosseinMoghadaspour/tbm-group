import type { DateField } from 'payload'

const FIELD_PATH = '@/components/AdminJalaliDateField#AdminJalaliDateField'
const CELL_PATH = '@/components/AdminJalaliDateCell#AdminJalaliDateCell'

/**
 * Marks a Payload date field to use the Shamsi (Jalali) admin editor and
 * list cell instead of the default Gregorian date picker.
 */
export const jalaliDateField = (field: DateField): DateField => ({
  ...field,
  admin: {
    ...field.admin,
    components: {
      ...field.admin?.components,
      Field: FIELD_PATH,
      Cell: CELL_PATH,
    },
  },
})
