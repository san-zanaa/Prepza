import assert from "node:assert/strict"
import test from "node:test"

import { sizeBreakdown, sortFiles, summarizeSizes } from "../lib/file-size-checker.ts"

test("converts byte values using decimal and binary unit bases", () => {
  assert.deepEqual(sizeBreakdown(1_000, "decimal").map(({ value }) => value), [1_000, 1, 0.001, 0.000001, 0.000000001])
  assert.deepEqual(sizeBreakdown(1_024, "binary").map(({ value }) => value), [1_024, 1, 1 / 1_024, 1 / 1_048_576, 1 / 1_073_741_824])
  assert.deepEqual(sizeBreakdown(9_007_199, "binary").map(({ unit }) => unit), ["B", "KiB", "MiB", "GiB", "TiB"])
})

test("summarizes combined and average file sizes including zero-byte files", () => {
  assert.deepEqual(summarizeSizes([0, 1_000, 3_000]), {
    count: 3,
    total: 4_000,
    largest: 3_000,
    smallest: 0,
    average: 4_000 / 3,
  })
  assert.deepEqual(summarizeSizes([]), { count: 0, total: 0, average: 0, largest: null, smallest: null })
})

test("sorts by filename and both size directions without mutating the source", () => {
  const files = [{ name: "file10.txt", size: 10 }, { name: "file2.txt", size: 2 }, { name: "large.txt", size: 20 }]
  assert.deepEqual(sortFiles(files, "name").map(({ name }) => name), ["file2.txt", "file10.txt", "large.txt"])
  assert.deepEqual(sortFiles(files, "smallest").map(({ size }) => size), [2, 10, 20])
  assert.deepEqual(sortFiles(files, "largest").map(({ size }) => size), [20, 10, 2])
  assert.equal(files[0]?.name, "file10.txt")
})
