const LEGACY_ROLE_PERMISSIONS = {
  admin: ['*'],
  master: [
    '*',
  ],
  true: [
    '*',
  ],
}

// Permisos que incluyen a otros. Mantener igual que IMPLIED_PERMISSIONS del backend
// (Redeterminacion/config/permissions.js).
const IMPLIED_PERMISSIONS = {
  'boletas.admin': ['boletas.manage'],
}

function unique(values) {
  return Array.from(new Set(values.filter(Boolean)))
}

export default defineNuxtPlugin(() => {
  const permissionsForCurrentUser = () => {
    const user = useUserStore()
    const permissions = unique([
      ...(user.permissions || []),
      ...(LEGACY_ROLE_PERMISSIONS[user.admin] || []),
    ])
    return unique([
      ...permissions,
      ...permissions.flatMap((permission) => IMPLIED_PERMISSIONS[permission] || []),
    ])
  }

  const can = (permission) => {
    const permissions = permissionsForCurrentUser()
    return permissions.includes('*') || permissions.includes(permission)
  }

  return { provide: { can, permissionsForCurrentUser } }
})
