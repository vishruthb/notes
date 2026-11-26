// Draws the local graph: this note in the middle, every note it links to or is
// linked from on a ring around it. The layout is computed once and never moves.
const SVG_NS = "http://www.w3.org/2000/svg"
const SIZE = 200
const CENTER = SIZE / 2
const MAX_NODES = 28

type Note = { id: string; title: string }

/** `folder/index` -> `folder/`, `index` -> `/`: the form links use in the content index. */
function simplify(slug: string): string {
  if (slug === "index") return "/"
  return slug.endsWith("/index") ? slug.slice(0, -"index".length) : slug
}

function el<K extends keyof SVGElementTagNameMap>(
  name: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, name)
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value))
  return node
}

document.addEventListener("nav", async () => {
  const root = document.querySelector<HTMLElement>(".note-graph")
  const svg = root?.querySelector("svg")
  const caption = root?.querySelector<HTMLElement>(".note-graph-caption")
  const slug = document.body.dataset.slug
  if (!root || !svg || !caption || !slug) return

  const index = await fetchData
  if (!root.isConnected) return

  const here = simplify(slug)
  const notes = new Map<string, Note>()
  const linksFrom = new Map<string, Set<string>>()
  for (const [full, details] of Object.entries(index)) {
    const id = simplify(full)
    notes.set(id, { id, title: details.title })
    linksFrom.set(id, new Set(details.links as string[]))
  }

  const linked = (a: string, b: string) => linksFrom.get(a)?.has(b) || linksFrom.get(b)?.has(a)
  const neighbours = [...notes.values()]
    .filter((n) => n.id !== here && !n.id.startsWith("tags/") && linked(here, n.id))
    .sort((a, b) => a.title.localeCompare(b.title))
  const shown = neighbours.slice(0, MAX_NODES)
  svg.replaceChildren()
  if (shown.length === 0) {
    root.hidden = true
    return
  }
  root.hidden = false

  // One ring while it stays readable, then two rings with alternating nodes.
  const twoRings = shown.length > 10
  const position = (i: number) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / shown.length
    const radius = twoRings && i % 2 === 1 ? 50 : 80
    return { x: CENTER + radius * Math.cos(angle), y: CENTER + radius * Math.sin(angle) }
  }
  const points = shown.map((_, i) => position(i))

  const idle =
    neighbours.length === 1
      ? "1 linked note"
      : `${neighbours.length} linked notes` +
        (neighbours.length > shown.length ? `, ${shown.length} shown` : "")
  caption.textContent = idle

  const edges = el("g", { class: "note-graph-edges" })
  const dots = el("g", { class: "note-graph-nodes" })
  const edgesOf = shown.map(() => [] as SVGLineElement[])

  shown.forEach((note, i) => {
    const spoke = el("line", { x1: CENTER, y1: CENTER, x2: points[i].x, y2: points[i].y })
    edges.append(spoke)
    edgesOf[i].push(spoke)
    for (let j = i + 1; j < shown.length; j++) {
      if (!linked(note.id, shown[j].id)) continue
      const chord = el("line", {
        class: "chord",
        x1: points[i].x,
        y1: points[i].y,
        x2: points[j].x,
        y2: points[j].y,
      })
      edges.append(chord)
      edgesOf[i].push(chord)
      edgesOf[j].push(chord)
    }
  })

  // links are relative to the site root, wherever the site is hosted
  const toRoot = "../".repeat(slug.split("/").length - 1) || "./"
  const open = (note: Note) =>
    window.spaNavigate(new URL(toRoot + (note.id === "/" ? "" : note.id), window.location.href))

  shown.forEach((note, i) => {
    const node = el("g", {
      class: "note-graph-node",
      role: "link",
      tabindex: 0,
      "aria-label": note.title,
    })
    // a generous invisible target, so small dots are easy to point at
    node.append(
      el("circle", { class: "hit", cx: points[i].x, cy: points[i].y, r: 10 }),
      el("circle", { class: "dot", cx: points[i].x, cy: points[i].y, r: 3.5 }),
    )
    const focus = (on: boolean) => {
      caption.textContent = on ? note.title : idle
      root.classList.toggle("is-focused", on)
      node.classList.toggle("is-active", on)
      edgesOf[i].forEach((edge) => edge.classList.toggle("is-active", on))
    }
    node.addEventListener("mouseenter", () => focus(true))
    node.addEventListener("mouseleave", () => focus(false))
    node.addEventListener("focus", () => focus(true))
    node.addEventListener("blur", () => focus(false))
    node.addEventListener("click", () => open(note))
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        open(note)
      }
    })
    dots.append(node)
  })

  const self = el("circle", { class: "self", cx: CENTER, cy: CENTER, r: 5 })
  svg.append(edges, dots, self)
})
