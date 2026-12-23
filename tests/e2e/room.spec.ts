import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { devices, expect, test, type Browser, type Page } from "@playwright/test"

const sql = (q: string) => execFileSync("docker", ["exec", "supabase_db_ShareRoom", "psql", "-U", "postgres", "-Atc", q]).toString().trim()
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC", "base64")

// Every test shares one address here, and the hourly limit has its own test in db.test.ts.
test.beforeEach(() => { sql("delete from private.opens") })

async function open(page: Page, length = "15 min") {
    await page.goto("/")
    await page.getByText(length, { exact: true }).click()
    await page.getByRole("button", { name: "Open a room" }).click()
    await expect(page.getByText("You’re the first one here")).toBeVisible()
    return page.url()
}
/** The other person: on a phone when this run is the desktop one, and the other way round. */
async function guest(browser: Browser, link: string, phone: boolean) {
    const page = await (await browser.newContext(phone ? devices["Pixel 7"] : { viewport: { width: 1280, height: 800 } })).newPage()
    await page.goto(link)
    await expect(page.getByRole("button", { name: "Add a file" })).toBeVisible()
    return page
}
async function say(page: Page, text: string) {
    await page.getByRole("textbox", { name: "Write" }).fill(text)
    await page.getByRole("button", { name: "Send" }).click()
}
const roomId = (page: Page) => page.evaluate(() => Object.keys(sessionStorage).find((k) => k.startsWith("owner:"))!.slice(6))
const people = (page: Page) => page.getByRole("banner").getByRole("button", { name: /^\d+ here/ })
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

test("two people share notes, code, a picture and a file, then the room is ended", async ({ page, browser }, info) => {
    const link = await open(page)
    expect(link).toMatch(/\/room#[0-9a-z]{4}-[0-9a-z]{4}-[0-9a-z]{4}$/)
    const other = await guest(browser, link, info.project.name === "desktop")

    await say(page, "hello from the first one")
    await expect(other.getByText("hello from the first one")).toBeVisible()
    await say(other, "and hello back")
    await expect(page.getByText("and hello back")).toBeVisible()

    await other.getByRole("button", { name: "Code", exact: true }).click()
    await say(other, `const a = "x".repeat(400) // ${"long ".repeat(40)}\nreturn a`)
    await expect(page.locator(".tok-keyword", { hasText: "const" })).toBeVisible()
    await noSideScroll(page)
    await noSideScroll(other)

    await page.locator("input[type=file]").setInputFiles([
        { name: "shot.png", mimeType: "image/png", buffer: PNG },
        { name: "data.bin", mimeType: "application/octet-stream", buffer: Buffer.from([0, 255, 7, 128]) },
    ])
    await page.getByRole("button", { name: "Send" }).click()
    const picture = other.getByRole("img", { name: "shot.png" })
    await expect(picture).toBeVisible()
    expect(await picture.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(10)
    const [download] = await Promise.all([
        other.waitForEvent("download"),
        other.getByRole("article").filter({ hasText: "data.bin" }).getByRole("button", { name: /^Download/ }).click(),
    ])
    expect(download.suggestedFilename()).toBe("data.bin")
    expect([...readFileSync(await download.path())]).toEqual([0, 255, 7, 128])

    // A refresh keeps the notes and who said what.
    await page.reload()
    await expect(page.getByText("and hello back")).toBeVisible()
    await expect(page.getByRole("article").getByText("You", { exact: true }).first()).toBeVisible()

    const id = await roomId(page)
    expect(sql(`select count(*) from private.notes where room_id = '${id}'`)).toBe("5")
    await expect(people(other)).toHaveAccessibleName(/^2 here You, /)
    await people(page).click()
    await page.getByRole("button", { name: "Close the room now" }).click()
    await page.getByRole("button", { name: "Delete it" }).click()
    for (const p of [page, other]) await expect(p.getByText("This room is closed")).toBeVisible()
    expect(sql(`select count(*) from private.notes where room_id = '${id}'`)).toBe("0")
    expect(await other.getByText("hello from the first one").count()).toBe(0)

    await other.goto("/")
    await other.goto(link)
    await expect(other.getByText("We can’t find that room")).toBeVisible()
})

test("when the time is up, everyone is out and the server has nothing left", async ({ page, browser }, info) => {
    const link = await open(page, "5 min")
    const id = await roomId(page)
    await say(page, "gone soon")
    await expect(page.getByRole("button", { name: "Copy", exact: true })).toBeVisible()
    sql(`update private.rooms set expires_at = now() + interval '9 seconds' where id = '${id}'`)
    const other = await guest(browser, link, info.project.name === "desktop")
    await expect(other.getByText("gone soon")).toBeVisible()
    await expect(other.getByText("This room is closed")).toBeVisible({ timeout: 15_000 })
    await expect.poll(() => sql(`select count(*) from private.rooms where id = '${id}'`)).toBe("0")
    await say(page, "too late")
    await expect(page.getByText("This room is closed").or(page.getByText("This room has closed.")).first()).toBeVisible()
})

test("nothing readable leaves the browser: not the code, the name, the note or the file", async ({ page }) => {
    const sent: string[] = []
    page.on("request", (r) => sent.push(r.url(), r.postData() ?? "", JSON.stringify(r.headers())))
    page.on("websocket", (ws) => ws.on("framesent", (f) => sent.push(f.payload.toString())))
    const link = await open(page)
    const name = await page.evaluate(() => sessionStorage.getItem("name")!)
    await say(page, "a very secret note")
    await page.locator("input[type=file]").setInputFiles({ name: "secret.txt", mimeType: "text/plain", buffer: Buffer.from("secret file body") })
    await page.getByRole("button", { name: "Send" }).click()
    await expect(page.getByRole("button", { name: /^Download/ })).toBeVisible()
    await expect(page.getByText("Sending…")).toHaveCount(0)
    await expect.poll(() => sent.some((s) => s.includes("presence"))).toBe(true)
    const all = sent.join("\n")
    const code = link.split("#")[1]
    for (const secret of [code, code.replaceAll("-", ""), "secret", Buffer.from("a very secret note").toString("base64").slice(0, 20), `"${name}"`])
        expect(all).not.toContain(secret)
    expect(sql(`select body from private.notes where room_id = '${await roomId(page)}'`)).not.toContain("secret")
})

test("notes and files cannot run scripts", async ({ page, browser }, info) => {
    const other = await guest(browser, await open(page), info.project.name === "desktop")
    const ran: string[] = []
    other.on("dialog", (d) => { ran.push(d.message()); void d.dismiss() })
    const attack = `<img src=x onerror=alert(1)><script>alert(2)</script> javascript:alert(3)`
    await say(page, attack)
    await page.getByRole("button", { name: "Code", exact: true }).click()
    await say(page, attack)
    await page.locator("input[type=file]").setInputFiles({ name: "x.svg", mimeType: "image/svg+xml", buffer: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" onload="alert(4)"/>`) })
    await page.getByRole("button", { name: "Send" }).click()
    const log = other.getByRole("log")
    await expect(log.getByText(attack)).toHaveCount(2)
    await expect(log.getByRole("button", { name: /^Download/ })).toBeVisible()
    await expect(log.locator("img, script, a")).toHaveCount(0)
    expect(ran).toEqual([])
    const csp = (await page.request.get("/room")).headers()["content-security-policy"]
    expect(csp).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic';/)
    expect(csp).toContain("frame-ancestors 'none'")
})

test("a file over 5 MB is refused before it is sent", async ({ page }) => {
    await open(page)
    await page.locator("input[type=file]").setInputFiles([
        { name: "big.bin", mimeType: "application/octet-stream", buffer: Buffer.alloc(5 * 1024 * 1024 + 1) },
        { name: "just-fits.bin", mimeType: "application/octet-stream", buffer: Buffer.alloc(5 * 1024 * 1024) },
    ])
    await expect(page.getByText("Files can be up to 5 MB each.")).toBeVisible()
    await expect(page.getByText("big.bin")).toHaveCount(0)
    await page.getByRole("button", { name: "Send" }).click()
    await expect(page.getByRole("article").getByText("just-fits.bin")).toBeVisible()
    await expect(page.getByText("Sending…")).toHaveCount(0, { timeout: 15_000 })
    await expect(page.getByText("Not sent.")).toHaveCount(0)
})

test("offline: the note is kept, sent again by hand, and missed notes arrive", async ({ page, browser, context }, info) => {
    const other = await guest(browser, await open(page), info.project.name === "desktop")
    await context.setOffline(true)
    await expect(page.getByText("You are offline.")).toBeVisible()
    await say(page, "written in a tunnel")
    await expect(page.getByText("Not sent.")).toBeVisible()
    await say(other, "are you there?")
    await context.setOffline(false)
    await expect(page.getByText("are you there?")).toBeVisible({ timeout: 10_000 })
    await expect(page.getByText("You are offline.")).toHaveCount(0)
    await page.getByRole("button", { name: "Try again" }).click()
    await expect(other.getByText("written in a tunnel")).toBeVisible()
})

test("joining by code, and codes that lead nowhere", async ({ page, browser }, info) => {
    const code = (await open(page)).split("#")[1]
    const other = await (await browser.newContext(info.project.name === "desktop" ? devices["Pixel 7"] : {})).newPage()
    await other.goto("/")
    await other.getByLabel("Have a code?").fill("nope")
    await other.getByRole("button", { name: "Join" }).click()
    await expect(other.getByText("That code is not complete.")).toBeVisible()
    await other.getByLabel("Have a code?").fill(code.toUpperCase().replaceAll("-", " "))
    await other.keyboard.press("Enter")
    await expect(other.getByRole("button", { name: "Add a file" })).toBeVisible()
    await say(other, "found it")
    await expect(page.getByText("found it")).toBeVisible()

    await other.goto("/room#0000-0000-0000")
    await expect(other.getByText("We can’t find that room")).toBeVisible()
    await other.goto("/room")
    await expect(other.getByText("This link is not complete")).toBeVisible()
    await other.goto("/anything")
    await expect(other.getByText("This page does not exist")).toBeVisible()
})

test("names: a new name reaches the other person", async ({ page, browser }, info) => {
    const other = await guest(browser, await open(page), info.project.name === "desktop")
    await people(page).click()
    const name = page.getByRole("textbox", { name: "Your name" })
    await name.fill("Asha")
    await name.press("Enter")
    await expect(people(other)).toHaveAccessibleName("2 here You, Asha")
    await people(other).click()
    await expect(other.getByRole("dialog").getByText("Asha")).toBeVisible()
    await other.keyboard.press("Escape")
    await expect(other.getByRole("dialog")).toHaveCount(0)
})

test("a name given at the door is used, and the front page fits one screen", async ({ page, browser }, info) => {
    await page.goto("/")
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true)
    // On the way in, nothing may claim the link is broken.
    await page.evaluate(() => {
        const seen = window as unknown as { broken?: boolean }
        new MutationObserver(() => { seen.broken ||= document.body.innerText.includes("This link is not complete") }).observe(document.body, { childList: true, subtree: true })
    })
    await page.getByLabel("Your name").fill("Ravi")
    await page.getByRole("button", { name: "Open a room" }).click()
    await expect(page.getByText("You’re the first one here")).toBeVisible()
    expect(await page.evaluate(() => (window as unknown as { broken?: boolean }).broken ?? false)).toBe(false)
    const other = await guest(browser, page.url(), info.project.name === "desktop")
    await expect(people(other)).toHaveAccessibleName("2 here You, Ravi")
})
