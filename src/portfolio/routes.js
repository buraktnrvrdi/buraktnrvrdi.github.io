export const pagePaths = {
  projeler: 'work',
  hakkimda: 'about',
  iletisim: 'contact',
  gizlilik: 'pp',
}

export function routePath({ sayfa, proje } = {}, language = 'tr') {
  const prefix = language === 'en' ? 'en/' : ''
  if (proje) return prefix + 'work/' + encodeURIComponent(proje) + '/'
  return prefix + (Object.hasOwn(pagePaths, sayfa) ? pagePaths[sayfa] + '/' : '')
}

export function readRoute(pathname, search, base = '/') {
  const [prefix, page, item] = pathname.slice(base.length).split('/').filter(Boolean)
  const english = prefix === 'en'
  const section = english ? page : prefix
  const project = section === 'work' ? (english ? item : page) : undefined
  const sayfa = Object.keys(pagePaths).find(key => pagePaths[key] === section)
  return {
    language: english || search.get('dil') === 'en' ? 'en' : 'tr',
    parameters: project ? { proje: project } : sayfa ? { sayfa } : {
      ...(search.has('sayfa') && { sayfa: search.get('sayfa') }),
      ...(search.has('proje') && { proje: search.get('proje') }),
    },
  }
}
