#!/usr/bin/env node
// SparrowCodes Video kit helper. Talks to the SparrowCodes API so an agent can list and download the video kit
// (characters, backgrounds, music, sound effects), make voiceovers and get word-timed captions.
//
//   node kit.mjs status
//   node kit.mjs library [characters|backgrounds|music|sfx|blocks] [--json]
//   node kit.mjs fetch <kit file path>... [--into assets]
//   node kit.mjs models
//   node kit.mjs voices --model <speech model> [--language <code or name>]
//   node kit.mjs voice --model <speech model> --voice <voice id> (--text "..." | --text-file f) --out file.mp3 [--speed 1] [--language x]
//   node kit.mjs captions <audio file> --model <speech-to-text model> --out words.json [--language <code>]
//
// Key: SPARROWCODES_API_KEY, or the account you are logged in to in the SparrowCodes CLI.
// Server: SPARROWCODES_URL (default https://api.sparrowcodes.com/v1).

import { execFileSync } from "node:child_process"
import { createWriteStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync, renameSync } from "node:fs"
import path from "node:path"
import { Readable } from "node:stream"
import { pipeline } from "node:stream/promises"

const BASE = (process.env.SPARROWCODES_URL || "https://api.sparrowcodes.com/v1").replace(/\/+$/, "")
const USER_AGENT = "sparrowcodes-video-plugin/0.1.0"

class KitError extends Error {}

function fail(message) {
  process.stderr.write(`kit: ${message}\n`)
  process.exit(1)
}

function apiKey() {
  const fromEnv = process.env.SPARROWCODES_API_KEY?.trim()
  if (fromEnv) return fromEnv
  // Fall back to the SparrowCodes CLI login. Only the SparrowCodes credential is read.
  // The installer's locations: ~/.sparrowcodes/bin on macOS and Linux, %LOCALAPPDATA%\SparrowCodes\bin on Windows.
  const candidates = [
    "sparrowcodes",
    path.join(process.env.HOME || process.env.USERPROFILE || "", ".sparrowcodes", "bin", "sparrowcodes"),
    ...(process.env.LOCALAPPDATA ? [path.join(process.env.LOCALAPPDATA, "SparrowCodes", "bin", "sparrowcodes.exe")] : []),
  ]
  for (const bin of candidates) {
    try {
      const out = execFileSync(bin, ["auth", "export", "sparrowcodes"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 20_000,
      })
      const items = JSON.parse(out)
      const active = (Array.isArray(items) ? items : []).find(
        (item) => item?.integrationID === "sparrowcodes" && item?.active && item?.value?.type === "key",
      )
      if (active?.value?.key) return active.value.key
    } catch {
      // not installed or not logged in: try the next option
    }
  }
  throw new KitError(
    "No SparrowCodes API key. Log in with `sparrowcodes` (then /login), or set SPARROWCODES_API_KEY to a key from https://sparrowcodes.com/dashboard.",
  )
}

let cachedKey
const key = () => (cachedKey ??= apiKey())

async function request(method, route, { body, headers = {}, raw = false } = {}) {
  const url = route.startsWith("http") ? route : `${BASE}${route}`
  let res
  try {
    res = await fetch(url, {
      method,
      headers: { authorization: `Bearer ${key()}`, "user-agent": USER_AGENT, ...headers },
      body,
      signal: AbortSignal.timeout(10 * 60_000),
    })
  } catch (error) {
    throw new KitError(`Could not reach ${BASE} (${error.cause?.code || error.message}).`)
  }
  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`
    let code
    try {
      const data = await res.json()
      code = data?.error?.type ?? data?.error?.code
      message = data?.error?.message || message
    } catch {}
    if (code === "plan_required") throw new KitError(`PLAN REQUIRED: ${message}`)
    throw new KitError(`${method} ${route} failed: ${message}`)
  }
  return raw ? res : res.json()
}

function args(list) {
  const flags = {}
  const positional = []
  for (let i = 0; i < list.length; i++) {
    const item = list[i]
    if (item.startsWith("--")) {
      const name = item.slice(2)
      const next = list[i + 1]
      if (next === undefined || next.startsWith("--")) flags[name] = true
      else {
        flags[name] = next
        i++
      }
    } else positional.push(item)
  }
  return { flags, positional }
}

const library = () => request("GET", "/video/kit")

function summarize(kit, section) {
  const lines = []
  if (!section || section === "characters") {
    lines.push(`CHARACTERS (${kit.characters?.length ?? 0}) - transparent WebM clips; every action is one clip`)
    for (const c of kit.characters ?? []) {
      lines.push(`  ${c.id}: ${c.name}`)
      for (const a of c.actions ?? [])
        lines.push(
          `    ${a.id}  ${a.label}  ${a.secs}s  ${a.w}x${a.h}  ground=${a.ground} cx=${a.cx}  file=${a.file}  tags: ${(a.tags ?? []).slice(0, 6).join(", ")}`,
        )
    }
  }
  if (!section || section === "backgrounds") {
    lines.push(`BACKGROUNDS (${kit.backgrounds?.length ?? 0}) - image = still WebP, loop = silent MP4`)
    for (const b of kit.backgrounds ?? [])
      lines.push(`  ${b.id}  ${b.label}  ${b.kind}${b.dark ? "  dark" : ""}  ${b.color || ""}  file=${b.file}`)
  }
  if (!section || section === "music") {
    lines.push(`MUSIC (${kit.music?.length ?? 0})`)
    for (const m of kit.music ?? []) lines.push(`  ${m.id}  ${m.label}  ${m.secs ?? "?"}s  file=${m.file}`)
  }
  if (!section || section === "sfx") {
    lines.push(`SOUND EFFECTS (${kit.sfx?.length ?? 0})`)
    for (const m of kit.sfx ?? []) lines.push(`  ${m.id}  ${m.label}  ${m.secs ?? "?"}s  file=${m.file}`)
  }
  if (section === "blocks") {
    lines.push(`BLOCKS (${kit.blocks?.length ?? 0})`)
    for (const b of kit.blocks ?? []) lines.push(`  ${b.id}  ${b.label ?? ""}  ${b.category ?? ""}`)
  }
  return lines.join("\n")
}

async function download(file, into) {
  if (typeof file !== "string" || !file || file.includes("..") || file.startsWith("/"))
    throw new KitError(`Not a kit file path: ${file}`)
  const target = path.join(into, file)
  const res = await request("GET", `/video/kit/files/${file.split("/").map(encodeURIComponent).join("/")}`, {
    raw: true,
  })
  const size = Number(res.headers.get("content-length") || 0)
  if (size && existsSync(target) && statSync(target).size === size) {
    await res.body?.cancel()
    return { target, cached: true }
  }
  mkdirSync(path.dirname(target), { recursive: true })
  const partial = `${target}.part`
  await pipeline(Readable.fromWeb(res.body), createWriteStream(partial))
  renameSync(partial, target)
  return { target, cached: false }
}

function list(value) {
  if (Array.isArray(value)) return value
  if (Array.isArray(value?.data)) return value.data
  if (Array.isArray(value?.voice_details)) return value.voice_details
  if (Array.isArray(value?.voices)) return value.voices.map((id) => (typeof id === "string" ? { id } : id))
  return []
}

/** True when `wanted` (a code like "hi" or a name like "Hindi") names `language` (a code or {code, name}). */
function sameLanguage(language, wanted) {
  const values = typeof language === "object" && language ? [language.code, language.name] : [language]
  return values
    .filter(Boolean)
    .map((item) => String(item).toLowerCase())
    .some((item) => item === wanted || item.split("-")[0] === wanted.split("-")[0])
}

async function main() {
  const [command, ...rest] = process.argv.slice(2)
  const { flags, positional } = args(rest)
  switch (command) {
    case "status": {
      const plan = await request("GET", "/plan")
      const name = (plan?.data ?? plan)?.plan?.name
      let kit = "available"
      try {
        await library()
      } catch (error) {
        if (!(error instanceof KitError) || !error.message.startsWith("PLAN REQUIRED")) throw error
        kit = "needs a paid plan"
      }
      console.log(`Server: ${BASE}\nPlan: ${name || "none (free or pay as you go)"}\nVideo kit: ${kit}`)
      return
    }
    case "library": {
      const kit = await library()
      const section = positional[0]
      if (section && !["characters", "backgrounds", "music", "sfx", "blocks"].includes(section))
        throw new KitError("Section must be characters, backgrounds, music, sfx or blocks")
      console.log(flags.json ? JSON.stringify(section ? kit[section] : kit, null, 1) : summarize(kit, section))
      return
    }
    case "fetch": {
      if (!positional.length) throw new KitError("Give one or more kit file paths, as printed by `library`.")
      const into = typeof flags.into === "string" ? flags.into : "assets/kit"
      for (const file of positional) {
        const result = await download(file, into)
        console.log(`${result.cached ? "have" : "saved"} ${result.target}`)
      }
      return
    }
    case "models": {
      const data = await request("GET", "/audio/models")
      for (const m of list(data))
        console.log(`${m.id}  languages: ${(m.languages ?? []).join(", ")}${m.cloning ? "  cloning" : ""}`)
      return
    }
    case "voices": {
      if (typeof flags.model !== "string") throw new KitError("--model is required (see `models`).")
      const data = await request("GET", `/audio/voices?model=${encodeURIComponent(flags.model)}`)
      const language = typeof flags.language === "string" ? flags.language.toLowerCase() : undefined
      if (language && Array.isArray(data?.languages) && !data.languages.some((l) => sameLanguage(l, language)))
        throw new KitError(`${flags.model} does not speak "${flags.language}". Run \`kit models\` to pick another model.`)
      // A voice without its own language speaks every language the model supports.
      const voices = list(data).filter((v) => {
        if (!language) return true
        const own = [v.language, ...(v.languages ?? [])].filter(Boolean)
        return own.length === 0 || own.some((l) => sameLanguage(l, language))
      })
      for (const v of voices) {
        const langs = [v.language, ...(v.languages ?? [])].filter(Boolean).join("/") || "all model languages"
        console.log(`${v.id}  ${v.name ?? ""}  ${v.gender ?? ""}  ${langs}  ${v.description ?? v.accent ?? ""}`.trim())
      }
      if (!voices.length) console.log("No voices matched.")
      return
    }
    case "voice": {
      for (const name of ["model", "voice", "out"])
        if (typeof flags[name] !== "string") throw new KitError(`--${name} is required`)
      const text = typeof flags.text === "string" ? flags.text : flags["text-file"] ? readFileSync(flags["text-file"], "utf8") : ""
      if (!text.trim()) throw new KitError("Give the words with --text or --text-file.")
      const format = path.extname(flags.out).slice(1).toLowerCase() || "mp3"
      if (!["mp3", "wav", "flac", "opus"].includes(format)) throw new KitError("--out must end in .mp3, .wav, .flac or .opus")
      const body = {
        model: flags.model,
        voice: flags.voice,
        input: text.trim(),
        response_format: format,
        ...(flags.speed ? { speed: Number(flags.speed) } : {}),
        ...(typeof flags.language === "string" ? { language: flags.language } : {}),
      }
      const res = await request("POST", "/audio/speech", {
        body: JSON.stringify(body),
        headers: { "content-type": "application/json" },
        raw: true,
      })
      mkdirSync(path.dirname(path.resolve(flags.out)), { recursive: true })
      writeFileSync(flags.out, Buffer.from(await res.arrayBuffer()))
      console.log(`saved ${flags.out}  (${res.headers.get("x-sparrow-characters") ?? "?"} characters, $${res.headers.get("x-sparrow-cost-usd") ?? "?"})`)
      return
    }
    case "captions": {
      const file = positional[0]
      if (!file || !existsSync(file)) throw new KitError("Give the audio file to transcribe.")
      if (typeof flags.out !== "string") throw new KitError("--out is required, for example --out captions.json")
      if (typeof flags.model !== "string") throw new KitError("--model is required: a speech-to-text model with word timings.")
      const form = new FormData()
      form.set("file", new Blob([readFileSync(file)]), path.basename(file))
      form.set("model", flags.model)
      form.set("response_format", "verbose_json")
      if (typeof flags.language === "string") form.set("language", flags.language)
      const data = await request("POST", "/audio/transcriptions", { body: form })
      if (!Array.isArray(data.words) || !data.words.length)
        throw new KitError("The transcription came back without word timings. Try another --model.")
      const words = data.words.map((w) => ({
        text: String(w.word ?? w.punctuated_word ?? w.text ?? "").trim(),
        start: Number(w.start),
        end: Number(w.end),
      }))
      writeFileSync(flags.out, JSON.stringify({ text: data.text, duration: data.duration, words }, null, 1))
      console.log(`saved ${flags.out}  (${words.length} words, ${data.duration}s, $${data.cost ?? "?"})`)
      return
    }
    default:
      console.log(readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1, 14).join("\n").replace(/^\/\/ ?/gm, ""))
      if (command) process.exitCode = 1
  }
}

main().catch((error) => fail(error instanceof KitError ? error.message : error?.stack || String(error)))
