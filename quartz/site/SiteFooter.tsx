import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "../components/types"
import { classNames } from "../util/lang"
// @ts-ignore
import script from "./scripts/copyEmail.inline"

const email = "vishruth@ucsd.edu"
const links = [
  { label: "x", href: "https://x.com/vishruthbh" },
  { label: "linkedin", href: "https://linkedin.com/in/vishruthb" },
  { label: "github", href: "https://github.com/vishruthb" },
]

/**
 * The footer under every page: on the left the same links (and copy-email button)
 * as vishruthb.github.io, and the credit on the right.
 */
const SiteFooter: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
  // the "not found" page stays bare
  if (fileData.slug === "404") return null

  return (
    <footer class={classNames(displayClass, "site-footer")}>
      <nav class="site-footer-links" aria-label="site links">
        {links.map(({ label, href }) => (
          <a class="site-footer-link" href={href} target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        ))}
        <button
          class="site-footer-link email-copy"
          type="button"
          data-copy-email={email}
          data-copy-label="email"
          data-copy-success-label="copied"
          data-copy-success-aria-label="email copied to clipboard"
          aria-label="copy email address"
        >
          email
        </button>
      </nav>
      <p>
        Content by{" "}
        <a href="https://vishruthb.github.io/" target="_blank" rel="noopener">
          Vishruth Bharath
        </a>
        .
      </p>
    </footer>
  )
}

SiteFooter.afterDOMLoaded = script

export default (() => SiteFooter) satisfies QuartzComponentConstructor
