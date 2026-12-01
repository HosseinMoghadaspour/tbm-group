import React from 'react'
import Image from 'next/image'

export function AdminLogo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', minHeight: 54, padding: '8px 4px' }}>
      <Image
        src="/tbm-group-logo.png"
        alt="TBM Group"
        width={154}
        height={57}
        priority
        style={{ display: 'block', width: 154, maxWidth: '100%', height: 'auto', objectFit: 'contain' }}
      />
    </div>
  )
}

export function AdminIcon() {
  return (
    <Image
      src="/tbm-group-logo.png"
      alt="TBM Group"
      width={38}
      height={28}
      style={{ display: 'block', width: 38, height: 28, objectFit: 'contain' }}
    />
  )
}
