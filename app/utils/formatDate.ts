/** Formats a content date (e.g. `2023-08-20`) as `August 20, 2023`, independent of the build machine's timezone. */
export const formatDate = (date?: string | Date | null) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  })
}

/** Formats a timestamp as `December 13, 2026, 15:45 UTC`, for data that changes during the day. */
export const formatDateTime = (date?: string | Date | null) => {
  if (!date) return ''
  const time = new Date(date).toISOString().slice(11, 16)
  return `${formatDate(date)}, ${time} UTC`
}
