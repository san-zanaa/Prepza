// Images are already compressed. A stored ZIP avoids recompression and extra dependencies.
const crcTable = Uint32Array.from({ length: 256 }, (_, byte) => {
  let value = byte
  for (let bit = 0; bit < 8; bit++) {
    value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0)
  }
  return value
})

function crc32(bytes: Uint8Array) {
  let value = 0xffffffff
  for (const byte of bytes)
    value = (value >>> 8) ^ crcTable[(value ^ byte) & 255]
  return (value ^ 0xffffffff) >>> 0
}

export async function zipImages(files: { name: string; blob: Blob }[]) {
  const parts: BlobPart[] = []
  const entries: BlobPart[] = []
  const encoder = new TextEncoder()
  let offset = 0
  let directorySize = 0
  for (const [index, { name, blob }] of files.entries()) {
    const filename = encoder.encode(`${index + 1}-${name}`)
    const crc = crc32(new Uint8Array(await blob.arrayBuffer()))
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034b50, true)
    local.setUint16(4, 20, true)
    local.setUint16(6, 0x0800, true)
    local.setUint16(12, 33, true)
    local.setUint32(14, crc, true)
    local.setUint32(18, blob.size, true)
    local.setUint32(22, blob.size, true)
    local.setUint16(26, filename.length, true)
    parts.push(local.buffer, filename, blob)

    const central = new DataView(new ArrayBuffer(46))
    central.setUint32(0, 0x02014b50, true)
    central.setUint16(4, 20, true)
    new Uint8Array(central.buffer, 6, 26).set(
      new Uint8Array(local.buffer, 4, 26)
    )
    central.setUint32(42, offset, true)
    entries.push(central.buffer, filename)
    offset += 30 + filename.length + blob.size
    directorySize += 46 + filename.length
    await new Promise<void>((resolve) => setTimeout(resolve, 0))
  }

  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, directorySize, true)
  end.setUint32(16, offset, true)
  return new Blob([...parts, ...entries, end.buffer], {
    type: "application/zip",
  })
}
