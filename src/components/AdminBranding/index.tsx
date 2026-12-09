import React from 'react'
import Image from 'next/image'

export function AdminLogo() {
  return (
    <div className="tbm-admin-logo">
      <Image
        src="/tbm-group-logo.png"
        alt="TBM Group"
        width={190}
        height={70}
        priority
        className="tbm-admin-logo__image"
      />
      <span className="tbm-admin-logo__caption">INDUSTRIAL GROUP / CMS</span>
    </div>
  )
}

export function AdminIcon() {
  return (
    <svg
      className="tbm-admin-icon"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="0.75" y="0.75" width="14.5" height="14.5" rx="3.5" fill="#0a2036" stroke="#c99d55" strokeWidth="1.2" />
      <path d="M4.2 5.1h7.6M8 5.1v6.7" stroke="#efd39d" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
