import { fireEvent, render } from '@testing-library/react'
import React from 'react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) =>
    React.createElement('a', { href: typeof href === 'string' ? href : '#', ...props }, children),
}))

vi.mock('next/image', () => ({
  default: ({ fill: _fill, priority: _priority, ...props }: Record<string, unknown>) =>
    React.createElement('img', { alt: '', ...props }),
}))

import { ProductDialogTrigger } from '@/components/ProductDialog/ProductDialogTrigger'

if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '')
  }
}
if (!HTMLDialogElement.prototype.close) {
  HTMLDialogElement.prototype.close = function close() {
    if (!this.open) return
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
}

const dialogData = {
  id: 'test-product',
  title: 'Test product',
  description: 'Test description',
  features: ['Feature one'],
  image: '/test.webp',
  groupTitle: 'Group',
  href: '/products/test',
}

describe('ProductDialogTrigger', () => {
  it('opens the dialog and closes it when the close button is clicked', () => {
    const { getByLabelText, container } = render(
      React.createElement(
        ProductDialogTrigger,
        {
          data: dialogData,
          locale: 'fa',
          children: React.createElement('div', null, 'Card content'),
        } as never,
      ),
    )

    const hint = container.querySelector('button[aria-haspopup="dialog"]') as HTMLElement
    fireEvent.click(hint)
    expect(document.querySelector('dialog')).toBeTruthy()

    fireEvent.click(getByLabelText('بستن پنجره'))
    expect(document.querySelector('dialog')).toBeNull()
  })

  it('keeps the dialog open when clicking inside its content', () => {
    const { container } = render(
      React.createElement(
        ProductDialogTrigger,
        {
          data: dialogData,
          locale: 'fa',
          children: React.createElement('div', null, 'Card content'),
        } as never,
      ),
    )

    fireEvent.click(container.querySelector('button[aria-haspopup="dialog"]') as HTMLElement)
    const dialog = document.querySelector('dialog') as HTMLDialogElement
    fireEvent.click(dialog.querySelector('h2') as HTMLElement)
    expect(document.querySelector('dialog')).toBeTruthy()
  })
})
