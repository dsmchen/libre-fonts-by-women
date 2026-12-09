import Link from 'next/link'
import fontData from '../src/data/fonts.json'
import type { FontRecord } from '../src/types/font'

const fonts = fontData as unknown as FontRecord[]

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <header className="mb-12 border-b border-stone-200 pb-8">
        <h1 className="text-4xl font-semibold tracking-tight">
          Libre Fonts by Women
        </h1>
        <p className="mt-3 text-stone-600">
          {fonts.length} libre fonts by women designers.
        </p>
      </header>

      <ol className="space-y-4">
        {fonts.map((font, index) => (
          <li
            key={font.id}
            className="flex gap-6 border-b border-stone-100 pb-4"
          >
            <span className="w-8 shrink-0 pt-1 text-xs tabular-nums text-stone-400">
              {String(index + 1).padStart(3, '0')}
            </span>
            <div>
              <Link
                href={`/fonts/${font.id}/`}
                className="text-xl underline-offset-4 hover:underline"
              >
                {font.name}
              </Link>
              <p className="text-sm text-stone-500">
                {font.designers.join(', ')}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </main>
  )
}
