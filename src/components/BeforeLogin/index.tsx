'use client'

import React from 'react'
import Link from 'next/link'

const copy = {
  title: 'پنل مدیریت گروه صنعتی TBM',
  text: 'برای مدیریت صفحات وب‌سایت، محصولات، مقالات و درخواست‌های مشتریان وارد حساب کاربری خود شوید.',
  back: 'بازگشت به وب‌سایت',
}

export default function BeforeLogin() {
  return (
    <div className="tbm-login-intro">
      <h2>{copy.title}</h2>
      <p className="tbm-login-intro__text">{copy.text}</p>
      <div className="tbm-login-intro__tools">
        <Link href="/" className="tbm-login-intro__back">{copy.back} ↗</Link>
      </div>
    </div>
  )
}
