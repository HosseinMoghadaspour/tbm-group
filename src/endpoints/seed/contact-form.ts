import type { RequiredDataFromCollectionSlug } from 'payload'

export const contactForm: RequiredDataFromCollectionSlug<'forms'> = {
  title: 'فرم تماس با گروه صنعتی TBM',
  submitButtonLabel: 'ارسال درخواست',
  confirmationType: 'message',
  confirmationMessage: {
    root: {
      type: 'root',
      children: [
        {
          type: 'heading',
          children: [{ type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text: 'درخواست شما با موفقیت ثبت شد.', version: 1 }],
          direction: null,
          format: '',
          indent: 0,
          tag: 'h2',
          version: 1,
        },
      ],
      direction: null,
      format: '',
      indent: 0,
      version: 1,
    },
  },
  fields: [
    { name: 'full-name', blockName: 'full-name', blockType: 'text', label: 'نام و نام خانوادگی', required: true, width: 100 },
    { name: 'email', blockName: 'email', blockType: 'email', label: 'ایمیل', required: false, width: 100 },
    { name: 'phone', blockName: 'phone', blockType: 'text', label: 'شماره تماس', required: true, width: 100 },
    { name: 'message', blockName: 'message', blockType: 'textarea', label: 'شرح درخواست', required: true, width: 100 },
  ],
}
