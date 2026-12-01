const normalizar = (email) => String(email || "").trim().toLowerCase();

export async function buscarFicha(base44, email) {
  const limpio = normalizar(email);
  if (!limpio) return null;
  const page = await base44.asServiceRole.entities.Vendedor.filter({ email: limpio }, { limit: 1 });
  return (page.items || [])[0] || null;
}

// Rol interno resuelto por la ficha de Equipo cuyo email coincide con el de la sesión.
// El rol de plataforma (admin) sigue valiendo como administrador.
export async function resolverAcceso(context) {
  const b = context.getBase44();
  const user = context.user;
  const ficha = await buscarFicha(b, user?.email).catch(() => null);
  const rol = ficha?.rol || (user?.role === "admin" ? "administrador" : null);
  const esAdmin = rol === "administrador";

  if (ficha) {
    const actual = user?.rol_equipo ?? user?.data?.rol_equipo ?? null;
    const deseado = ficha.rol || "vendedor";
    if (actual !== deseado) {
      await b.asServiceRole.entities.User.update(user.id, { rol_equipo: deseado }).catch(() => null);
    }
  }

  return { user, ficha, rol, esAdmin };
}

export async function requerirAdmin(context) {
  const acceso = await resolverAcceso(context);
  if (!acceso.esAdmin) {
    throw Object.assign(new Error("Sólo un administrador puede hacer esta acción."), { status: 403 });
  }
  return acceso;
}

// Mantiene el permiso de acceso del usuario alineado con su ficha de Equipo.
export async function sincronizarRolUsuario(base44, email, rol) {
  const limpio = normalizar(email);
  if (!limpio) return;
  const page = await base44.asServiceRole.entities.User.filter({ email: limpio }, { limit: 1 }).catch(() => null);
  const usuario = (page?.items || [])[0];
  if (!usuario) return;
  await base44.asServiceRole.entities.User.update(usuario.id, { rol_equipo: rol }).catch(() => null);
}