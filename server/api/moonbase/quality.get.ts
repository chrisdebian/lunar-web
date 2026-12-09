/** What the moonbase needs, ranked by reach, for /quality. */
export default defineEventHandler(async () => moonbaseQuality(await loadMoonbaseIndex()))
