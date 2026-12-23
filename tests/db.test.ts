// The real migrations, on a real Postgres (PGlite), called the way a visitor's browser calls them.
import { readFileSync, readdirSync } from "node:fs"
import { before, beforeEach, test } from "node:test"
import assert from "node:assert/strict"
import { PGlite } from "@electric-sql/pglite"

const db = new PGlite()
const A = "a".repeat(32)
const B = "b".repeat(32)
const owner = "00000000-0000-4000-8000-000000000001"
const MB = 1024 * 1024

async function as<T>(role: string, sql: string, args: unknown[] = []) {
    await db.exec(`set role ${role}`)
    try {
        return (await db.query<{ r: T }>(sql, args)).rows[0]?.r
    } finally {
        await db.exec("reset role")
    }
}
type Room = { notes: { id: string; seq: number; body: string }[] }
const open = (room: string, minutes = 5) => as("anon", "select open_room($1, $2, $3) r", [room, owner, minutes])
const read = (room: string, after = 0) => as<Room | null>("anon", "select read_room($1, $2) r", [room, after])
const add = (room: string, body = "x", file: string | null = null, id = crypto.randomUUID()) =>
    as("anon", "select add_note($1, $2, $3, $4) r", [room, id, body, file]).then(() => id)
const file = (room: string, id: string) => as<string | null>("anon", "select read_file($1, $2) r", [room, id])
const count = (table: string) => db.query<{ n: number }>(`select count(*)::int n from private.${table}`).then((q) => q.rows[0].n)
const expire = (room: string) => db.query("update private.rooms set expires_at = now() where id = $1", [room])
const bytes = (n: number) => Buffer.alloc(n, 7).toString("base64")

before(async () => {
    await db.exec("create role anon; create role authenticated; create table public.messages (id int); create table public.rooms (id text)")
    for (const f of readdirSync("supabase/migrations").sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, "utf8"))
})
beforeEach(() => db.exec("delete from private.rooms; delete from private.opens"))

test("access: a visitor cannot touch any table directly", async () => {
    for (const t of ["rooms", "notes", "opens", "salt"]) {
        await assert.rejects(as("anon", `select 1 r from private.${t}`), /permission denied/)
        await assert.rejects(as("anon", `delete from private.${t}`), /permission denied/)
    }
    await assert.rejects(as("anon", "select private.purge()"), /permission denied/)
})

test("access: only the five room functions are open to visitors", async () => {
    const { rows } = await db.query<{ proname: string }>(`
        select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where nspname in ('public', 'private') and has_function_privilege('anon', p.oid, 'execute') order by 1`)
    assert.deepEqual(rows.map((r) => r.proname), ["add_note", "end_room", "open_room", "read_file", "read_room"])
})

test("access: one room never shows another room's notes or files", async () => {
    await open(A)
    await open(B)
    const id = await add(A, "forA", bytes(10))
    assert.equal((await read(A))!.notes.length, 1)
    assert.equal((await read(B))!.notes.length, 0)
    assert.equal(await file(B, id), null)
    assert.equal(await file(A, id), bytes(10))
})

test("access: a wrong code looks the same as an ended room, and opens nothing", async () => {
    assert.equal(await read(B), null)
    await assert.rejects(add(B), /room_gone/)
    assert.equal(await count("rooms"), 0)
})

test("expiry: an ended room is unreadable, then deleted with its notes and files", async () => {
    await open(A)
    const id = await add(A, "secret", bytes(1000))
    await expire(A)
    assert.equal(await file(A, id), null)
    await assert.rejects(add(A), /room_gone/)
    assert.equal(await count("notes"), 1)
    assert.equal(await read(A), null) // reading an ended room also deletes it
    assert.equal(await count("rooms"), 0)
    assert.equal(await count("notes"), 0)
})

test("expiry: the scheduled purge deletes only ended rooms", async () => {
    await open(A)
    await open(B)
    await add(A)
    await add(B)
    await expire(A)
    await db.exec("select private.purge()")
    assert.equal(await count("rooms"), 1)
    assert.equal((await read(B))!.notes.length, 1)
})

test("expiry: rooms last 5, 15 or 60 minutes and nothing else", async () => {
    for (const m of [0, 6, 1440, -5]) await assert.rejects(open(A, m), /bad_minutes/)
    await open(A, 60)
    const { rows } = await db.query<{ m: number }>("select extract(epoch from expires_at - created_at)::int / 60 m from private.rooms")
    assert.equal(rows[0].m, 60)
})

test("ending early: needs the opener's token", async () => {
    await open(A)
    await add(A)
    assert.equal(await as("anon", "select end_room($1, $2) r", [A, crypto.randomUUID()]), false)
    assert.equal(await count("rooms"), 1)
    assert.equal(await as("anon", "select end_room($1, $2) r", [A, owner]), true)
    assert.equal(await count("notes"), 0)
})

test("limits: 5 MB a file, 25 MB a room, 300 notes a room", async () => {
    await open(A)
    await assert.rejects(add(A, "x", bytes(5 * MB + 29)), /file_too_big/)
    await assert.rejects(add(A, "x", bytes(6 * MB)), /file_too_big/)
    await assert.rejects(add(A, "x".repeat(120001)), /note_too_big/)
    await assert.rejects(add(A, ""), /note_too_big/)
    await assert.rejects(add(A, "\u{1F600}".repeat(9)), /note_too_big/) // not base64: would be 4 bytes a character
    assert.equal(await count("notes"), 0)
    await add(A, "x", bytes(5 * MB + 28))
    await db.query("update private.rooms set bytes = $1", [25 * MB - 10])
    await assert.rejects(add(A, "x".repeat(11)), /room_full/)
    await add(A, "x".repeat(10))
    await db.query("update private.rooms set bytes = 0")
    await db.query("insert into private.notes (id, room_id, body) select gen_random_uuid(), $1, 'x' from generate_series(1, 298)", [A])
    await assert.rejects(add(A), /room_full/)
})

test("limits: uploads stop before the database fills up", async () => {
    await open(A)
    await open(B)
    await db.query("update private.rooms set bytes = $1, opener = 'someone else' where id = $2", [300 * MB, B])
    await assert.rejects(add(A), /service_full/)
})

test("limits: one visitor cannot use up the space for everyone", async () => {
    await open(A)
    await open(B)
    await db.query("update private.rooms set bytes = $1 where id = $2", [75 * MB, B])
    await assert.rejects(add(A), /visitor_full/)
    await db.query("update private.rooms set opener = 'someone else' where id = $1", [B])
    await add(A)
})

test("limits: one visitor opens 30 rooms an hour, and others are not affected", async () => {
    const from = (ip: string) => db.query("select set_config('request.headers', $1, false)", [JSON.stringify({ "cf-connecting-ip": ip })])
    await from("203.0.113.1")
    for (let i = 0; i < 30; i++) await open(i.toString(16).padStart(32, "0"))
    await assert.rejects(open(A), /too_many_rooms/)
    await from("203.0.113.2")
    await open(A)
    await from("2001:db8:1:2::1")
    await open(B)
    await from("2001:db8:1:2:ffff::9")
    await open("c".repeat(32))
    const same = await db.query("select 1 from private.opens group by who having count(*) = 2")
    assert.equal(same.rows.length, 1, "one IPv6 network is one visitor")
    const { rows } = await db.query<{ who: string }>("select distinct who from private.opens")
    assert.ok(rows.every((r) => /^[0-9a-f]{64}$/.test(r.who)), "the address itself is never stored")
    await db.exec("select set_config('request.headers', '', false)")
})

test("reading after a point returns only newer notes, in order", async () => {
    await open(A)
    for (const b of ["1", "2", "3"]) await add(A, b)
    const all = (await read(A))!.notes
    assert.deepEqual(all.map((n) => n.body), ["1", "2", "3"])
    assert.deepEqual((await read(A, all[1].seq))!.notes.map((n) => n.body), ["3"])
})

test("the old plain-text tables are gone", async () => {
    const { rows } = await db.query("select 1 from pg_tables where schemaname = 'public'")
    assert.equal(rows.length, 0)
})
