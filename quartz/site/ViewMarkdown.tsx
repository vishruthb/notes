import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "../components/types"
import { joinSegments, pathToRoot } from "../util/path"
import { classNames } from "../util/lang"
import { markdownSource } from "./RawMarkdown"
// @ts-ignore
import script from "./scripts/viewMarkdown.inline"

/**
 * Sidebar toggle that swaps the rendered note for its Markdown source (emitted by
 * RawMarkdown). Without JavaScript it is a plain link to the `.md` file.
 */
const ViewMarkdown: QuartzComponent = ({ ctx, fileData, displayClass }: QuartzComponentProps) => {
  // only notes have a source file; folder and tag listings are generated
  if (!markdownSource(ctx, fileData)) return null
  const src = joinSegments(pathToRoot(fileData.slug!), `${fileData.slug}.md`)

  return (
    <a
      class={classNames(displayClass, "md-toggle")}
      href={src}
      aria-label="View Markdown"
      aria-pressed="false"
      data-router-ignore
      data-no-popover="true"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <rect x="2.75" y="6.25" width="18.5" height="11.5" rx="2" />
        <path d="M6.25 14.75v-5.5l2.5 3 2.5-3v5.5M15.25 9.25v5.5m-2-2 2 2 2-2" />
      </svg>
      <span class="md-toggle-tip" aria-hidden="true">
        View Markdown
      </span>
    </a>
  )
}

ViewMarkdown.afterDOMLoaded = script

export default (() => ViewMarkdown) satisfies QuartzComponentConstructor
