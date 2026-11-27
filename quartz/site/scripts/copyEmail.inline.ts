// The footer's "email" button copies the address and confirms with a decode-style
// label change, as on vishruthb.github.io (this is that site's script, adapted to
// Quartz's client-side navigation).
const GLYPHS = "abcdefghijklmnopqrstuvwxyz#%&*+=<>/_"
const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]

function fallbackCopyText(text: string): boolean {
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.setAttribute("readonly", "")
  textarea.style.position = "fixed"
  textarea.style.left = "-9999px"
  textarea.style.top = "-9999px"
  document.body.appendChild(textarea)
  textarea.focus()
  textarea.select()
  try {
    return document.execCommand("copy")
  } catch {
    return false
  } finally {
    document.body.removeChild(textarea)
  }
}

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      return fallbackCopyText(text)
    }
  }
  return fallbackCopyText(text)
}

function setup(button: HTMLButtonElement) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const defaultLabel = button.dataset.copyLabel ?? button.textContent ?? ""
  const defaultAriaLabel = button.getAttribute("aria-label") ?? "copy email address"
  const copiedLabel = button.dataset.copySuccessLabel ?? "copied"
  const copiedAriaLabel = button.dataset.copySuccessAriaLabel ?? "email copied to clipboard"
  let resetTimer: number | undefined
  let frame = 0

  // The scramble rewrites the button text every frame, so screen readers get a
  // separate status region instead of the button announcing each frame.
  const status = document.createElement("span")
  status.setAttribute("role", "status")
  status.style.cssText =
    "position:absolute;top:0;left:0;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;"
  document.body.appendChild(status)

  // Each letter flickers through random glyphs, then locks into the target,
  // sweeping left to right.
  function scrambleTo(target: string) {
    window.cancelAnimationFrame(frame)
    if (reduceMotion) {
      button.textContent = target
      return
    }

    const from = button.textContent ?? ""
    const length = Math.max(from.length, target.length)
    const letters = Array.from({ length }, (_, i) => {
      const start = i * 2 + Math.floor(Math.random() * 4)
      return {
        from: from[i] ?? "",
        to: target[i] ?? "",
        start,
        end: start + 8 + Math.floor(Math.random() * 8),
        glyph: "",
      }
    })
    let tick = 0

    const render = () => {
      const fragment = document.createDocumentFragment()
      let settled = 0
      for (const letter of letters) {
        if (tick >= letter.end) {
          settled += 1
          fragment.appendChild(document.createTextNode(letter.to))
        } else if (tick >= letter.start) {
          if (!letter.glyph || Math.random() < 0.3) letter.glyph = randomGlyph()
          const span = document.createElement("span")
          span.className = "scramble-glyph"
          span.textContent = letter.glyph
          fragment.appendChild(span)
        } else {
          fragment.appendChild(document.createTextNode(letter.from))
        }
      }
      button.replaceChildren(fragment)
      if (settled < letters.length) {
        tick += 1
        frame = window.requestAnimationFrame(render)
      }
    }
    render()
  }

  function setCopied(copied: boolean) {
    window.clearTimeout(resetTimer)
    scrambleTo(copied ? copiedLabel : defaultLabel)
    button.classList.toggle("is-copied", copied)
    button.setAttribute("aria-label", copied ? copiedAriaLabel : defaultAriaLabel)
    status.textContent = copied ? copiedAriaLabel : ""
    if (copied) resetTimer = window.setTimeout(() => setCopied(false), 1600)
  }

  const onClick = async () => {
    if (button.dataset.copyEmail && (await copyText(button.dataset.copyEmail))) setCopied(true)
  }
  button.addEventListener("click", onClick)
  window.addCleanup(() => {
    button.removeEventListener("click", onClick)
    window.clearTimeout(resetTimer)
    window.cancelAnimationFrame(frame)
    button.textContent = defaultLabel
    button.classList.remove("is-copied")
    status.remove()
  })
}

document.addEventListener("nav", () => {
  document.querySelectorAll<HTMLButtonElement>("button[data-copy-email]").forEach(setup)
})
