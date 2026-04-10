export function getUser() {
  if (typeof window === "undefined") return null
  return JSON.parse(localStorage.getItem("medtechUser"))
}

export function isPatient() {
  const user = getUser()
  return user?.role === "patient"
}

export function isDoctor() {
  const user = getUser()
  return user?.role === "doctor"
}