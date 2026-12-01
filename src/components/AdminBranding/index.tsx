import React from 'react'

export function AdminLogo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', minHeight: 54, padding: '8px 4px' }}>
      <img
        src="/tbm-group-logo.png"
        alt="TBM Group"
        style={{ display: 'block', width: 154, maxWidth: '100%', height: 'auto', objectFit: 'contain' }}
      />
    </div>
  )
}

export function AdminIcon() {
  return (
    <img
      src="/tbm-group-logo.png"
      alt="TBM Group"
      style={{ display: 'block', width: 38, height: 28, objectFit: 'contain' }}
    />
  )
}
