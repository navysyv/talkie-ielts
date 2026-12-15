export function safeAuthRedirect(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/';
  return value;
}
export function rememberAuthRedirect(path: string) {try {sessionStorage.setItem('talkie:auth-redirect',safeAuthRedirect(path));} catch {}}
export function takeAuthRedirect(): string {try {const path=sessionStorage.getItem('talkie:auth-redirect');sessionStorage.removeItem('talkie:auth-redirect');return safeAuthRedirect(path);}catch{return '/';}}
