import { readFileSync } from "node:fs"
import { test } from "node:test"
import assert from "node:assert/strict"
import { deriveRoom, newCode, parseCode, seal, sealJson, unseal, unsealJson } from "../src/lib/crypto.ts"
import { lightAt } from "../src/lib/light.ts"
import { readPayload } from "../src/lib/note.ts"
import { highlight, looksLikeCode } from "../src/lib/highlight.ts"

test("room codes: 60 random bits, readable, and forgiving to type", () => {
    const codes = new Set(Array.from({ length: 1000 }, newCode))
    assert.equal(codes.size, 1000)
    for (const c of codes) {
        assert.match(c, /^[0-9a-hjkmnp-tv-z]{4}(-[0-9a-hjkmnp-tv-z]{4}){2}$/)
        assert.equal(parseCode(c), c)
    }
    for (const same of ["k7m2-x9pq-41rd", "K7M2 X9PQ 41RD", "k7m2x9pqL1rd".replace("L1", "4l"), "https://x.test/room#k7m2-x9pq-41rd"])
        assert.equal(parseCode(same), "k7m2-x9pq-41rd")
    for (const bad of ["", "abc", "k7m2-x9pq-41r", "k7m2-x9pq-41rd5", "k7m2-x9pq-41r!", "https://x.test/room"]) assert.equal(parseCode(bad), null)
})

test("encryption: the same code opens it, another code does not", async () => {
    const [a, again, b] = await Promise.all(["k7m2-x9pq-41rd", "k7m2-x9pq-41rd", "k7m2-x9pq-41re"].map(deriveRoom))
    assert.match(a.id, /^[0-9a-f]{32}$/)
    assert.equal(a.id, again.id)
    assert.notEqual(a.id, b.id)
    const sealed = await sealJson(a.key, "note1", { text: "héllo 👋" })
    assert.ok(!atob(sealed).includes("llo"))
    assert.deepEqual(await unsealJson(again.key, "note1", sealed), { text: "héllo 👋" })
    await assert.rejects(unsealJson(b.key, "note1", sealed))
    await assert.rejects(unsealJson(a.key, "note2", sealed), "a note cannot be passed off as another one")
})

test("encryption: a full-size file survives the round trip and stays within the server's limit", async () => {
    const { key } = await deriveRoom(newCode())
    const file = new Uint8Array(5 * 1024 * 1024).map((_, i) => i * 31)
    const sealed = await seal(key, "f", file)
    assert.ok(sealed.length < 7_000_000)
    assert.ok(Buffer.from(await unseal(key, "f", sealed)).equals(Buffer.from(file)))
})

function contrast(a: number[], b: number[]) {
    const lum = (c: number[]) => {
        const [r, g, bl] = c.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        return 0.2126 * r + 0.7152 * g + 0.0722 * bl
    }
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
    return (hi + 0.05) / (lo + 0.05)
}

test("light: text on the wall is readable at every moment, from morning to dusk", () => {
    const css = readFileSync("src/app/globals.css", "utf8")
    const colour = (name: string) => css.match(new RegExp(`--color-${name}: #(..)(..)(..);`))!.slice(1).map((h) => parseInt(h, 16))
    for (let t = 0; t <= 1; t += 0.001) {
        const { wall, beam } = lightAt(t)
        for (const behind of [wall, beam]) {
            assert.ok(contrast(colour("ink"), behind) >= 7, `ink at ${t}`)
            assert.ok(contrast(colour("soft"), behind) >= 4.5, `soft text at ${t}: ${contrast(colour("soft"), behind)}`)
        }
    }
})

test("highlighting never changes the code", () => {
    for (const code of ["", "a", `const x = "<b>" // hi\nif (x) { return 0x1f }`, `/* open`, `# c\ndef f(): 'it\\'s'`, "color: #ff00aa; `t`", `"unclosed\nnext`])
        assert.equal(highlight(code).map((t) => t.text).join(""), code)
    assert.deepEqual(highlight(`return "a" // b`).map((t) => t.kind), ["keyword", undefined, "string", undefined, "comment"])
})

test("pasted code is spotted, prose is not", () => {
    assert.ok(looksLikeCode("function a() {\n  return 1\n}"))
    assert.ok(looksLikeCode("def f(x):\n    return x"))
    assert.ok(!looksLikeCode("Hi there,\nare you free at five?\nThanks"))
    assert.ok(!looksLikeCode("const x = 1;"))
})

test("a malformed note is dropped, and unknown fields never get in", () => {
    const ok = { from: "a", name: "Wren", kind: "text", text: "hi" }
    const file = { name: "a.png", type: "image/png", size: 9, width: 4, height: 3 }
    assert.deepEqual(readPayload({ ...ok, error: { a: 1 }, blob: 1, seq: {}, file: {} }), ok)
    assert.deepEqual(readPayload({ ...ok, kind: "file", file: { ...file, extra: {} } }), { ...ok, kind: "file", file })
    for (const bad of [null, 1, "x", [], {}, { ...ok, text: { a: 1 } }, { ...ok, name: null }, { ...ok, name: "x".repeat(25) }, { ...ok, kind: "html" },
        { ...ok, kind: "file" }, { ...ok, kind: "file", file: { ...file, name: {} } }, { ...ok, kind: "file", file: { ...file, width: -1 } }])
        assert.equal(readPayload(bad), null, JSON.stringify(bad))
})
