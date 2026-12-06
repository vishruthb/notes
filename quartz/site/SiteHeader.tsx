import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "../components/types"
import { pathToRoot } from "../util/path"
import { classNames } from "../util/lang"

// the other sections of vishruthb.github.io, which the notes sit under
const sections = [
  { label: "Writing", href: "/writing/" },
  { label: "Research", href: "/research/" },
]

/**
 * The top of the left sidebar: the same name and the same three sections as the header
 * of vishruthb.github.io, so the notes read as one more section of that site. The name
 * and the other sections lead out of the notes, so the notes' own router leaves them be.
 */
const SiteHeader: QuartzComponent = ({ cfg, fileData, displayClass }: QuartzComponentProps) => {
  const notes =
    fileData.slug === "404"
      ? new URL(`https://${cfg.baseUrl ?? "example.com"}`).pathname
      : pathToRoot(fileData.slug!)

  return (
    <div class={classNames(displayClass, "site-header")}>
      <p class="site-name">
        <a href="/" data-router-ignore data-no-popover="true">
          Vishruth Bharath
        </a>
      </p>
      <nav class="site-sections" aria-label="sections">
        {sections.map(({ label, href }) => (
          <a href={href} data-router-ignore data-no-popover="true">
            {label}
          </a>
        ))}
        <a
          href={notes}
          data-no-popover="true"
          aria-current={fileData.slug === "index" ? "page" : "true"}
        >
          Notes
        </a>
      </nav>
    </div>
  )
}

export default (() => SiteHeader) satisfies QuartzComponentConstructor
