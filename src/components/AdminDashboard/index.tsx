import React from 'react'
import { Gutter } from '@payloadcms/ui'

import BeforeDashboard from '@/components/BeforeDashboard'

/**
 * Full replacement for Payload's default collection-card dashboard.
 *
 * The curated dashboard below is the single entry point for editors, so the
 * default grid of technical collections and English labels no longer appears
 * twice on the same page.
 */
export default function AdminDashboard() {
  return (
    <Gutter className="dashboard tbm-admin-home">
      <BeforeDashboard />
    </Gutter>
  )
}
