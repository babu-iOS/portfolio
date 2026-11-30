import { Fragment } from 'react'

/** Renders content text where **double asterisks** mark highlighted words. */
export default function Rich({ text, mark = 'font-semibold text-fg' }: { text: string; mark?: string }) {
  return (
    <>
      {text.split('**').map((part, i) =>
        i % 2 ? (
          <span key={i} className={mark}>
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}
