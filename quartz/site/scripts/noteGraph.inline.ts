// Draws the local graph: this note in the middle, the notes it links to or is linked
// from around it, and (when there are only a few) the notes one step further out.
// The layout is seeded by the note's address, so every note gets its own shape, the
// same on every visit, and nothing moves once it is drawn.
const SVG_NS = "http://www.w3.org/2000/svg"
const CENTER = 100 // the viewBox is 200 x 200
const MAX_NODES = 28
const TAU = 2 * Math.PI

type Note = { id: string; title: string }
type Point = { x: number; y: number }

/** `folder/index` -> `folder/`, `index` -> `/`: the form links use in the content index. */
function simplify(slug: string): string {
  if (slug === "index") return "/"
  return slug.endsWith("/index") ? slug.slice(0, -"index".length) : slug
}

/** A small deterministic random source (mulberry32) seeded from a string. */
function seeded(text: string): () => number {
  let state = 2166136261
  for (let i = 0; i < text.length; i++) state = Math.imul(state ^ text.charCodeAt(i), 16777619)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function el<K extends keyof SVGElementTagNameMap>(
  name: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, name)
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value))
  return node
}

const polar = (angle: number, radius: number, from: Point = { x: CENTER, y: CENTER }): Point => ({
  x: from.x + radius * Math.cos(angle),
  y: from.y + radius * Math.sin(angle),
})

/** A gently bowed line from `a` to `b`; `bend` is the bow as a fraction of its length. */
function arc(a: Point, b: Point, bend: number): string {
  const mx = (a.x + b.x) / 2 - (b.y - a.y) * bend
  const my = (a.y + b.y) / 2 + (b.x - a.x) * bend
  const r = (n: number) => n.toFixed(1)
  return `M${r(a.x)} ${r(a.y)}Q${r(mx)} ${r(my)} ${r(b.x)} ${r(b.y)}`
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
    if (id.startsWith("tags/")) continue
    notes.set(id, { id, title: details.title })
    linksFrom.set(id, new Set(details.links as string[]))
  }

  const linked = (a: string, b: string) => linksFrom.get(a)?.has(b) || linksFrom.get(b)?.has(a)
  const neighboursOf = (id: string) =>
    [...notes.values()]
      .filter((n) => n.id !== id && linked(id, n.id))
      .sort((a, b) => a.title.localeCompare(b.title))

  const neighbours = neighboursOf(here)
  const near = neighbours.slice(0, MAX_NODES)
  svg.replaceChildren()
  if (near.length === 0) {
    root.hidden = true
    return
  }
  root.hidden = false

  const random = seeded(here)
  const between = (min: number, max: number) => min + random() * (max - min)
  const sign = () => (random() < 0.5 ? -1 : 1)

  // --- the notes one link away -------------------------------------------------
  // Few notes get an irregular fan (never a straight line through the centre);
  // many get one or two loose rings.
  const sparse = near.length <= 4
  const start = between(0, TAU)
  const spread = near.length === 2 ? between(0.3, 0.42) * TAU : TAU / near.length
  const nearPoints = near.map((_, i) => {
    const jitter = near.length < 3 ? 0 : between(-0.28, 0.28) * spread
    const ring = near.length > 10 && i % 2 === 1 ? between(44, 54) : between(72, 84)
    return polar(start + i * spread + jitter, sparse ? between(40, 58) : ring)
  })

  // --- with room to spare, the notes two links away ------------------------------
  const far: { note: Note; point: Point; parent: number }[] = []
  if (sparse) {
    const taken = new Set([here, ...near.map((n) => n.id)])
    near.forEach((note, i) => {
      const outward = Math.atan2(nearPoints[i].y - CENTER, nearPoints[i].x - CENTER)
      const beyond = neighboursOf(note.id)
        .filter((n) => !taken.has(n.id))
        .slice(0, 4)
      beyond.forEach((n, k) => {
        taken.add(n.id)
        // fan out on the side facing away from the centre
        const offset = (k - (beyond.length - 1) / 2) * between(0.5, 0.75)
        const point = polar(outward + offset, between(24, 36), nearPoints[i])
        far.push({ note: n, point, parent: i })
      })
    })
  }

  const count = neighbours.length
  const idle =
    (count === 1 ? "1 linked note" : `${count} linked notes`) +
    (count > near.length ? `, ${near.length} shown` : "")
  caption.textContent = idle

  const edges = el("g", { class: "note-graph-edges" })
  const dots = el("g", { class: "note-graph-nodes" })
  const middle = { x: CENTER, y: CENTER }
  const bow = () => sign() * between(0.06, 0.16)

  const nearEdges = near.map(() => [] as SVGPathElement[])
  near.forEach((note, i) => {
    const spoke = el("path", { d: arc(middle, nearPoints[i], bow()) })
    edges.append(spoke)
    nearEdges[i].push(spoke)
    for (let j = i + 1; j < near.length; j++) {
      if (!linked(note.id, near[j].id)) continue
      const chord = el("path", { class: "chord", d: arc(nearPoints[i], nearPoints[j], bow()) })
      edges.append(chord)
      nearEdges[i].push(chord)
      nearEdges[j].push(chord)
    }
  })

  // links are relative to the site root, wherever the site is hosted
  const toRoot = "../".repeat(slug.split("/").length - 1) || "./"
  const open = (note: Note) =>
    window.spaNavigate(new URL(toRoot + (note.id === "/" ? "" : note.id), window.location.href))

  // how to light up each drawn note, so links elsewhere on the page can do it too
  const focusOf = new Map<string, (on: boolean) => void>()

  const addNode = (note: Note, at: Point, lit: SVGPathElement[], kind: string, radius: number) => {
    const node = el("g", {
      class: `note-graph-node ${kind}`,
      role: "link",
      tabindex: 0,
      "aria-label": note.title,
    })
    // a generous invisible target, so small dots are easy to point at
    node.append(
      el("circle", { class: "hit", cx: at.x, cy: at.y, r: 9 }),
      el("circle", { class: "dot", cx: at.x, cy: at.y, r: radius }),
    )
    const focus = (on: boolean) => {
      caption.textContent = on ? note.title : idle
      root.classList.toggle("is-focused", on)
      node.classList.toggle("is-active", on)
      lit.forEach((edge) => edge.classList.toggle("is-active", on))
    }
    focusOf.set(note.id, focus)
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
  }

  for (const { note, point, parent } of far) {
    const twig = el("path", { class: "far", d: arc(nearPoints[parent], point, bow()) })
    edges.append(twig)
    // pointing at a distant note lights the whole path back to this one
    addNode(note, point, [twig, nearEdges[parent][0]], "far", 2.4)
  }
  near.forEach((note, i) => addNode(note, nearPoints[i], nearEdges[i], "near", 3.5))

  // Pointing at a link in the note, or in the backlinks, lights the same connection here.
  const rootPath = new URL(toRoot, window.location.href).pathname
  const links = document.querySelectorAll<HTMLAnchorElement>(
    ".center article a.internal, .backlinks a.internal",
  )
  for (const link of links) {
    const url = new URL(link.href)
    if (url.origin !== window.location.origin || !url.pathname.startsWith(rootPath)) continue
    let id: string
    try {
      id = decodeURIComponent(url.pathname.slice(rootPath.length)) || "/"
    } catch {
      continue
    }
    const focus = focusOf.get(id)
    if (!focus) continue
    const on = () => focus(true)
    const off = () => focus(false)
    link.addEventListener("mouseenter", on)
    link.addEventListener("mouseleave", off)
    link.addEventListener("focus", on)
    link.addEventListener("blur", off)
    window.addCleanup(() => {
      link.removeEventListener("mouseenter", on)
      link.removeEventListener("mouseleave", off)
      link.removeEventListener("focus", on)
      link.removeEventListener("blur", off)
    })
  }

  svg.append(edges, dots, el("circle", { class: "self", cx: CENTER, cy: CENTER, r: 5 }))

  // Frame the drawing: a small graph is shown larger instead of floating in the box.
  const all = [middle, ...nearPoints, ...far.map((f) => f.point)]
  const xs = all.map((p) => p.x)
  const ys = all.map((p) => p.y)
  const side = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 110)
  const frame = side + 24
  const left = (Math.min(...xs) + Math.max(...xs) - frame) / 2
  const top = (Math.min(...ys) + Math.max(...ys) - frame) / 2
  svg.setAttribute("viewBox", [left, top, frame, frame].map((n) => n.toFixed(1)).join(" "))
})
