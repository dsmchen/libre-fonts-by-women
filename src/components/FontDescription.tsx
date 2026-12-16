import { Fragment } from 'react'
import type { DescriptionPart } from '@/types/font'

type FontDescriptionProps = {
  text: string
  parts?: DescriptionPart[]
}

/**
 * Render a description, marking the parts whose language differs from the
 * page's `lang`. The text itself is always rendered verbatim.
 */
export function FontDescription({ text, parts }: FontDescriptionProps) {
  if (!parts) return text

  return (
    <>
      {parts.map((part, index) =>
        part.lang ? (
          <span key={index} lang={part.lang}>
            {part.text}
          </span>
        ) : (
          <Fragment key={index}>{part.text}</Fragment>
        ),
      )}
    </>
  )
}
