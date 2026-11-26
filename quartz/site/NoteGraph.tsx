import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "../components/types"
import { classNames } from "../util/lang"
// @ts-ignore
import script from "./scripts/noteGraph.inline"

/**
 * A small, still map of the notes one link away from the current one: no physics,
 * no dragging, nothing to load beyond the content index the page already fetches.
 * The drawing is done by scripts/noteGraph.inline.ts.
 */
const NoteGraph: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
  if (!fileData.slug) return null
  return (
    <div class={classNames(displayClass, "note-graph")} hidden>
      <h3>Graph</h3>
      <svg viewBox="0 0 200 200" role="group" aria-label="Notes linked with this one"></svg>
      <p class="note-graph-caption" aria-live="polite"></p>
    </div>
  )
}

NoteGraph.afterDOMLoaded = script

export default (() => NoteGraph) satisfies QuartzComponentConstructor
