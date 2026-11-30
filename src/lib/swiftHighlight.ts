/** Minimal Swift tokenizer — enough to colour a showcase snippet the way Xcode does. */

export type TokenKind = 'kw' | 'str' | 'cmt' | 'num' | 'type' | 'type2' | 'fn' | 'attr' | 'pre' | 'plain'
export type Token = { text: string; kind: TokenKind }

const KEYWORDS = new Set(
  'import struct class final enum protocol extension func let var return if else guard switch case default for in while try await async throws throw self Self init deinit static private public internal fileprivate open some any where as is nil true false'.split(' '),
)
// types declared "in this project" use the project-type colour, like Xcode
const PROJECT_TYPES = new Set(['Developer', 'Portfolio', 'Skill', 'Pattern', 'Idea', 'Shipped', 'Experience'])

const RE = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|(@\w+)|(#\w+)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)|(\s+)|(.)/g

export function tokenizeLine(line: string): Token[] {
  const out: Token[] = []
  let m: RegExpExecArray | null
  let prev = ''
  RE.lastIndex = 0
  while ((m = RE.exec(line))) {
    const [t, cmt, str, attr, pre, num, word] = m
    let kind: TokenKind = 'plain'
    if (cmt) kind = 'cmt'
    else if (str) kind = 'str'
    else if (attr) kind = 'attr'
    else if (pre) kind = 'pre'
    else if (num) kind = 'num'
    else if (word) {
      const next = line.slice(RE.lastIndex).trimStart()[0]
      if (KEYWORDS.has(word)) kind = 'kw'
      else if (PROJECT_TYPES.has(word)) kind = 'type'
      else if (/^[A-Z]/.test(word)) kind = 'type2'
      else if (next === '(' || prev === '.') kind = 'fn'
    }
    if (!/^\s+$/.test(t)) prev = t
    out.push({ text: t, kind })
  }
  return out
}
