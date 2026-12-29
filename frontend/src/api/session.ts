// Kept for this tab only, so closing it signs the user out of this browser.
const key = 'timemate-token'

export const getToken = () => window.sessionStorage.getItem(key)
export const saveToken = (token: string) => window.sessionStorage.setItem(key, token)
export const clearToken = () => window.sessionStorage.removeItem(key)
