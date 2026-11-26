import {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "../components/types"
import { classNames } from "../util/lang"

/** The one-line footer under every page. */
const SiteFooter: QuartzComponent = ({ displayClass }: QuartzComponentProps) => (
  <footer class={classNames(displayClass, "site-footer")}>
    <p>
      Content by{" "}
      <a href="https://vishruthb.github.io/" target="_blank" rel="noopener">
        Vishruth Bharath
      </a>{" "}
      © {new Date().getFullYear()}
    </p>
  </footer>
)

export default (() => SiteFooter) satisfies QuartzComponentConstructor
