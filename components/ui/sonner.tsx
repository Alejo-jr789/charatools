'use client'

import { useTheme } from 'next-themes'
import { Toaster as Sonner, ToasterProps } from 'sonner'

const Toaster = ({ theme: propTheme, ...props }: ToasterProps) => {
  const { theme } = useTheme()

  return (
    <Sonner
      theme={(propTheme ?? (theme === 'dark' ? 'dark' : 'light')) as ToasterProps['theme']}
      className="toaster group"
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
