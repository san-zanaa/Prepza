import { BatchImageTool } from "./BatchImageTool"
import { ColorTool } from "./ColorTool"
import { ImageToolShell } from "./shared"
import { SingleImageTool } from "./SingleImageTool"
import type { ImageToolId } from "@/data/image-tools/catalog"

export function ImageToolPage({ id }: { id: ImageToolId }) {
  let tool
  if (id === "image-to-pdf" || id === "bulk-image-resizer")
    tool = <BatchImageTool pdf={id === "image-to-pdf"} />
  else if (id === "color-picker" || id === "hex-to-rgb")
    tool = <ColorTool picker={id === "color-picker"} />
  else tool = <SingleImageTool id={id} />
  return <ImageToolShell id={id}>{tool}</ImageToolShell>
}
