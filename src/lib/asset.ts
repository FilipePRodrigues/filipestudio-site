export function homeLink(hash: string) {
  return typeof location === 'undefined' || location.pathname === import.meta.env.BASE_URL
    ? hash : assetUrl(hash)
}

export function assetUrl(path: string): string {
  const normalized = path.replace(/^\/+/, '')
  return `${import.meta.env.BASE_URL}${normalized}`
}
