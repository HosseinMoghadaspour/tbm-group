'use client'

import React, { createContext, useContext } from 'react'
import type { ContactCopy } from '@/data/contact-content'

const SupportContactContext = createContext<ContactCopy | null>(null)

export function SupportContactProvider({
  contact,
  children,
}: {
  contact: ContactCopy | null
  children: React.ReactNode
}) {
  return <SupportContactContext.Provider value={contact}>{children}</SupportContactContext.Provider>
}

/** CMS-managed contact details; null means "use the static fallback". */
export const useSupportContact = () => useContext(SupportContactContext)
