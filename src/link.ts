/** Where a plain left click on a link would go, if that is another page of this site. Otherwise null. A link that only
 * changes the query is not another page: apps use those for tabs and filters, next to the text that is being held. */
export function pageBehind(event: MouseEvent, here: string): string | null {
  if (event.button !== 0) return null
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return null
  const to = new URL(link.href, here)
  const from = new URL(here)
  return to.origin === from.origin && to.pathname !== from.pathname ? to.href : null
}
