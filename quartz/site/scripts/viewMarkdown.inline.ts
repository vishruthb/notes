// Markdown mode: show a note's Markdown source in place of the rendered page.
// The choice is kept for the browser session, so it follows you from note to note.
const STORAGE_KEY = "markdown-mode"

function setLabel(toggle: HTMLAnchorElement, on: boolean) {
  const label = on ? "View HTML" : "View Markdown"
  toggle.setAttribute("aria-label", label)
  toggle.setAttribute("aria-pressed", String(on))
  const tip = toggle.querySelector(".md-toggle-tip")
  if (tip) tip.textContent = label
}

async function setMode(toggle: HTMLAnchorElement, on: boolean) {
  const article = document.querySelector<HTMLElement>(".center > article")
  if (!article) return

  setLabel(toggle, on)
  // CSS hides the rendered note and shows the source while this class is set
  document.body.classList.toggle("md-mode", on)
  if (!on || article.parentElement?.querySelector(":scope > pre.md-source")) return

  const res = await fetch(toggle.href)
  // the reader may have moved on, or switched back, while the source was loading
  if (!res.ok || !article.isConnected || !document.body.classList.contains("md-mode")) {
    if (!res.ok) setMode(toggle, false)
    return
  }
  const source = document.createElement("pre")
  source.className = "md-source"
  source.textContent = (await res.text()).trim()
  article.after(source)
}

document.addEventListener("nav", () => {
  document.querySelectorAll("pre.md-source").forEach((el) => el.remove())
  const toggle = document.querySelector<HTMLAnchorElement>("a.md-toggle")
  if (!toggle) {
    document.body.classList.remove("md-mode")
    return
  }

  setMode(toggle, sessionStorage.getItem(STORAGE_KEY) === "1")

  const onClick = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return // let the raw file open in a new tab
    e.preventDefault()
    const on = !document.body.classList.contains("md-mode")
    sessionStorage.setItem(STORAGE_KEY, on ? "1" : "0")
    setMode(toggle, on)
  }
  toggle.addEventListener("click", onClick)
  window.addCleanup(() => toggle.removeEventListener("click", onClick))
})
