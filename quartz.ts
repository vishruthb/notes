import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { RawMarkdown } from "./quartz/site/RawMarkdown"
import ViewMarkdown from "./quartz/site/ViewMarkdown"
import NoteGraph from "./quartz/site/NoteGraph"
import SiteFooter from "./quartz/site/SiteFooter"

const config = await loadQuartzConfig()
// publish each note's Markdown source for the "View Markdown" toggle
config.plugins.emitters.push(RawMarkdown())
export default config

// Site-specific components (quartz/site/) join the layout built from quartz.config.yaml:
// the Markdown toggle closes the left sidebar, the graph opens the right one, and the
// footer is our own.
export const layout = await loadQuartzLayout({})
layout.defaults.left = [...(layout.defaults.left ?? []), ViewMarkdown()]
layout.defaults.right = [NoteGraph(), ...(layout.defaults.right ?? [])]
layout.defaults.footer = [SiteFooter()]
