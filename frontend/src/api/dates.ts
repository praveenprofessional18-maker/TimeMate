// The server stores UTC; SQLite omits the suffix, so add it before parsing.
export const parseServerDate = (value: string) =>
  new Date(/(Z|[+-]\d\d:\d\d)$/.test(value) ? value : `${value}Z`)

export const formatDateTime = (value: string) =>
  parseServerDate(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

export const formatRupees = (paise: number) =>
  `₹${(paise / 100).toLocaleString('en-IN')}`
