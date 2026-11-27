import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "../components/types"
import { classNames } from "../util/lang"

const links = [
  { label: "GitHub", href: "https://github.com/vishruthb" },
  { label: "LinkedIn", href: "https://linkedin.com/in/vishruthb" },
  { label: "X", href: "https://x.com/vishruthbh" },
  { label: "Email", href: "mailto:vishruth@ucsd.edu" },
]

/** The footer under every page: the credit on the left, where to find me on the right. */
const SiteFooter: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
  // the "not found" page stays bare
  if (fileData.slug === "404") return null

  return (
    <footer class={classNames(displayClass, "site-footer")}>
      <p>
        Content by{" "}
        <a href="https://vishruthb.github.io/" target="_blank" rel="noopener">
          Vishruth Bharath
        </a>
        .
      </p>
      <nav class="site-footer-links" aria-label="Elsewhere">
        {links.map(({ label, href }) => (
          <a
            href={href}
            {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener" })}
          >
            {label}
          </a>
        ))}
      </nav>
    </footer>
  )
}

export default (() => SiteFooter) satisfies QuartzComponentConstructor
