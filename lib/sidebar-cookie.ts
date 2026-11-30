export const SIDEBAR_COOKIE = "argos_sidebar"

const ONE_YEAR = 60 * 60 * 24 * 365

export function isSidebarCollapsed(value: string | undefined): boolean {
  return value === "collapsed"
}

export function sidebarCookie(collapsed: boolean, secure: boolean): string {
  const value = `${SIDEBAR_COOKIE}=${collapsed ? "collapsed" : "expanded"}; Path=/; Max-Age=${ONE_YEAR}; SameSite=Lax`
  return secure ? `${value}; Secure` : value
}
