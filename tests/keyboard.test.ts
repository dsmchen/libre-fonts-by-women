// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { isTypingTarget } from '../src/lib/keyboard.ts'

function element(tag: string, attributes: Record<string, string> = {}) {
  const node = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) {
    node.setAttribute(name, value)
  }
  return node
}

test('isTypingTarget is false for non-elements and ordinary elements', () => {
  expect(isTypingTarget(null)).toBe(false)
  expect(isTypingTarget(document.createTextNode('text'))).toBe(false)
  expect(isTypingTarget(element('div'))).toBe(false)
  expect(isTypingTarget(element('button'))).toBe(false)
})

test('isTypingTarget recognizes form controls', () => {
  expect(isTypingTarget(element('input'))).toBe(true)
  expect(isTypingTarget(element('textarea'))).toBe(true)
  expect(isTypingTarget(element('select'))).toBe(true)
})

test('isTypingTarget recognizes contenteditable elements and descendants', () => {
  const editor = element('div', { contenteditable: 'true' })
  const child = element('span')
  editor.append(child)

  expect(isTypingTarget(editor)).toBe(true)
  expect(isTypingTarget(child)).toBe(true)
})

test('isTypingTarget recognizes role="textbox" elements and descendants', () => {
  const textbox = element('div', { role: 'textbox' })
  const child = element('span')
  textbox.append(child)

  expect(isTypingTarget(textbox)).toBe(true)
  expect(isTypingTarget(child)).toBe(true)
})
