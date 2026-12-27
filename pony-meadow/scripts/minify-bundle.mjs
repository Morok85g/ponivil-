#!/usr/bin/env node
// Safe, conservative minifier for the offline bundle's JS.
// Removes comments and collapses horizontal whitespace only.
// It does not rename identifiers. It preserves strings, template
// literals (with ${...}), regex literals and base64 payloads.

export function minifyJs(code) {
  const n = code.length;
  let i = 0;
  let out = '';

  function isRegexContext(last) {
    if (!last) return true;
    if (/^[A-Za-z0-9_$)\]}]$/.test(last)) return false;
    return true;
  }

  while (i < n) {
    const ch = code[i];

    // Line comment
    if (ch === '/' && i + 1 < n && code[i + 1] === '/') {
      i += 2;
      while (i < n && code[i] !== '\n') i++;
      continue;
    }

    // Block comment
    if (ch === '/' && i + 1 < n && code[i + 1] === '*') {
      let hasNl = false;
      i += 2;
      while (i < n - 1 && !(code[i] === '*' && code[i + 1] === '/')) {
        if (code[i] === '\n') hasNl = true;
        i++;
      }
      i += 2;
      out += hasNl ? '\n' : ' ';
      continue;
    }

    // Single/double quoted string
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      let val = quote;
      while (j < n) {
        val += code[j];
        if (code[j] === '\\') {
          j++;
          if (j < n) { val += code[j]; j++; }
          continue;
        }
        if (code[j] === quote) { j++; break; }
        j++;
      }
      out += val;
      i = j;
      continue;
    }

    // Template literal (preserved; ${...} is copied unchanged)
    if (ch === '`') {
      let j = i + 1;
      let val = '`';
      while (j < n) {
        const c = code[j];
        if (c === '\\') {
          val += code[j];
          j++;
          if (j < n) { val += code[j]; j++; }
          continue;
        }
        if (c === '`') {
          val += c;
          j++;
          break;
        }
        if (c === '$' && j + 1 < n && code[j + 1] === '{') {
          val += '${';
          j += 2;
          let depth = 1;
          while (j < n && depth > 0) {
            const cc = code[j];
            if (cc === '"' || cc === "'") {
              const q = cc;
              val += cc;
              j++;
              while (j < n) {
                val += code[j];
                if (code[j] === '\\') {
                  j++;
                  if (j < n) { val += code[j]; j++; }
                  continue;
                }
                if (code[j] === q) { j++; break; }
                j++;
              }
              continue;
            }
            if (cc === '`') {
              // nested template
              val += cc;
              j++;
              while (j < n) {
                const tc = code[j];
                if (tc === '\\') {
                  val += code[j];
                  j++;
                  if (j < n) { val += code[j]; j++; }
                  continue;
                }
                if (tc === '`') {
                  val += tc;
                  j++;
                  break;
                }
                if (tc === '$' && j + 1 < n && code[j + 1] === '{') {
                  val += '${';
                  j += 2;
                  let d2 = 1;
                  while (j < n && d2 > 0) {
                    const c2 = code[j];
                    if (c2 === '"' || c2 === "'") {
                      const q2 = c2;
                      val += c2;
                      j++;
                      while (j < n) {
                        val += code[j];
                        if (code[j] === '\\') {
                          j++;
                          if (j < n) { val += code[j]; j++; }
                          continue;
                        }
                        if (code[j] === q2) { j++; break; }
                        j++;
                      }
                      continue;
                    }
                    if (c2 === '`') {
                      // Should not happen in well-formed code; stop to avoid runaway.
                      val += c2;
                      j++;
                      break;
                    }
                    if (c2 === '{') d2++;
                    else if (c2 === '}') {
                      d2--;
                      if (d2 === 0) { val += c2; j++; break; }
                    }
                    val += c2;
                    j++;
                  }
                  continue;
                }
                val += tc;
                j++;
              }
              continue;
            }
            if (cc === '/' && j + 1 < n) {
              if (code[j + 1] === '/') {
                while (j < n && code[j] !== '\n') j++;
                continue;
              }
              if (code[j + 1] === '*') {
                j += 2;
                while (j < n - 1 && !(code[j] === '*' && code[j + 1] === '/')) j++;
                j += 2;
                continue;
              }
            }
            if (cc === '{') depth++;
            else if (cc === '}') {
              depth--;
              if (depth === 0) {
                val += cc;
                j++;
                break;
              }
            }
            val += cc;
            j++;
          }
          continue;
        }
        val += c;
        j++;
      }
      out += val;
      i = j;
      continue;
    }

    // Regex literal
    if (ch === '/' && isRegexContext(out.length ? out.trimEnd().slice(-1) : '')) {
      let j = i + 1;
      let val = '/';
      let inClass = false;
      let ok = true;
      while (j < n) {
        val += code[j];
        if (code[j] === '\\') {
          j++;
          if (j < n) { val += code[j]; j++; }
          continue;
        }
        if (inClass) {
          if (code[j] === ']') inClass = false;
        } else {
          if (code[j] === '[') inClass = true;
          else if (code[j] === '/') { j++; break; }
          else if (code[j] === '\n') { ok = false; break; }
        }
        j++;
      }
      if (ok) {
        while (j < n && /[gimsuy]/.test(code[j])) {
          val += code[j];
          j++;
        }
        out += val;
        i = j;
        continue;
      }
      // Fall through to division operator
    }

    // Whitespace
    if (/[ \t\r\n]/.test(ch)) {
      let j = i;
      let hasNl = false;
      while (j < n && /[ \t\r\n]/.test(code[j])) {
        if (code[j] === '\n') hasNl = true;
        j++;
      }
      out += hasNl ? '\n' : ' ';
      i = j;
      continue;
    }

    // Other token run
    let j = i;
    let buf = '';
    while (j < n) {
      const c = code[j];
      if (/[ \t\r\n]/.test(c) || c === '"' || c === "'" || c === '`' || c === '/') break;
      buf += c;
      j++;
    }
    if (buf) {
      out += buf;
      i = j;
      continue;
    }

    out += ch;
    i++;
  }

  return out;
}

export function minifyCss(code) {
  let s = code.replace(/\/\*[\s\S]*?\*\//g, '');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}
