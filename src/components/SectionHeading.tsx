import type { ReactNode } from 'react'

export function SectionHeading({
  id,
  children,
}: {
  id: string
  children: ReactNode
}) {
  return (
    <h2 className="text-xl font-medium leading-tight tracking-tight" id={id}>
      {children}
    </h2>
  )
}
