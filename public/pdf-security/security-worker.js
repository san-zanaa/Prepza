// Local qpdf runtime, isolated in a worker; never send documents or passwords over the network.
import { configure, encrypt, decrypt, inspect, run } from "./index.js"
configure({ wasmUrl: new URL("./qpdf.wasm", import.meta.url) })
self.onmessage = async event => {
  const { mode, buffer, password } = event.data
  try {
    const input = new Uint8Array(buffer)
    const info = await inspect(input)
    if (mode === "protect" && info.encrypted) throw { code: "ALREADY_PROTECTED" }
    if (mode === "unlock" && !info.encrypted) throw { code: "NOT_PROTECTED" }
    if (mode === "unlock") {
      // Some encrypted PDFs open with an empty user password. Do not mistake
      // that fallback for authentication of the password the user supplied.
      const proof = await run(["--suppress-password-recovery", `--password=${password}`, "--show-encryption", "input.pdf"], { "input.pdf": input })
      if (proof.exitCode !== 0 || !/Supplied password is (?:owner|user) password/.test(proof.stdout)) throw { code: "WRONG_PASSWORD" }
    }
    const result = mode === "protect" ? await encrypt(input, { userPassword: password, ownerPassword: password }) : await decrypt(input, password)
    if (result.warnings.length) throw { code: "UNSUPPORTED" }
    const check = await inspect(result.bytes, mode === "protect" ? password : undefined)
    if (check.encrypted !== (mode === "protect")) throw { code: "UNSUPPORTED" }
    if (mode === "protect") {
      const locked = await inspect(result.bytes)
      if (!locked.encrypted || !locked.needsPassword) throw { code: "UNSUPPORTED" }
    }
    const output = result.bytes.slice()
    self.postMessage({ ok: true, buffer: output.buffer }, [output.buffer])
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? error.code : "UNSUPPORTED"
    self.postMessage({ ok: false, code })
  }
}
