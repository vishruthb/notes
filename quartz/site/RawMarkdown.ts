import fs from "fs"
import path from "path"
import { FilePath, joinSegments } from "../util/path"
import { QuartzEmitterPlugin } from "../plugins/types"
import { ProcessedContent, QuartzPluginData } from "../plugins/vfile"
import { BuildCtx } from "../util/ctx"

/**
 * Publishes each note's Markdown source next to its page (`note.html` -> `note.md`),
 * for the "View Markdown" toggle in the sidebar. Only published notes are passed to
 * emitters, so drafts and ignored files are never copied.
 */
async function* copySources(ctx: BuildCtx, content: ProcessedContent[]) {
  for (const [, file] of content) {
    const source = markdownSource(ctx, file.data)
    if (!source) continue
    const dest = joinSegments(ctx.argv.output, `${file.data.slug}.md`) as FilePath
    await fs.promises.mkdir(path.dirname(dest), { recursive: true })
    await fs.promises.copyFile(source, dest)
    yield dest
  }
}

/**
 * The Markdown file a page was written in, if there is one: folder and tag listings
 * are generated and have a path but no file behind it.
 */
export function markdownSource(ctx: BuildCtx, data: QuartzPluginData): string | undefined {
  if (!data.slug || !data.relativePath?.endsWith(".md")) return undefined
  const source = joinSegments(ctx.argv.directory, data.relativePath)
  return fs.existsSync(source) ? source : undefined
}

export const RawMarkdown: QuartzEmitterPlugin = () => ({
  name: "RawMarkdown",
  emit: copySources,
  partialEmit: copySources,
})
