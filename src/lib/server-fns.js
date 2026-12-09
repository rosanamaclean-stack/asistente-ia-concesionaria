import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { atenderMensaje } from "@/lib/recepcionista.server";
import { resolverAcceso, requerirAdmin, sincronizarRolUsuario } from "@/lib/equipo.server";

const canalEnum = z.enum(["whatsapp", "instagram", "facebook"]);

/* ---------------- Catálogo ---------------- */

export const listMotos = createServerFn({ method: "GET" }).middleware([requireUser]).handler(async ({ context }) => {
  const page = await context.getBase44().entities.Moto.list({ sort: "marca", limit: 200 });
  return page.items || [];
});

const MotoInput = z.object({
  modelo: z.string().min(1),
  marca: z.string().min(1),
  anio: z.coerce.number().optional(),
  tipo: z.string().optional(),
  cilindrada: z.coerce.number().optional(),
  precio: z.coerce.number().min(0),
  cuotas: z.coerce.number().optional(),
  anticipo: z.coerce.number().optional(),
  cuota_mensual: z.coerce.number().optional(),
  colores: z.array(z.string()).optional(),
  stock: z.coerce.number().min(0),
  descripcion: z.string().optional(),
  activo: z.boolean().optional(),
});

export const createMoto = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(MotoInput)
  .handler(({ data, context }) => context.getBase44().entities.Moto.create(data));

export const updateMoto = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(MotoInput.partial().extend({ id: z.string() }))
  .handler(({ data: { id, ...patch }, context }) => context.getBase44().entities.Moto.update(id, patch));

export const deleteMoto = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(({ data, context }) => context.getBase44().entities.Moto.delete(data.id));

/* ---------------- Conversaciones ---------------- */

export const listConversaciones = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(
    z.object({ canal: z.string().optional(), estado: z.string().optional(), interesado: z.string().optional() }).optional(),
  )
  .handler(async ({ data, context }) => {
    const query = {};
    if (data?.canal) query.canal = data.canal;
    if (data?.estado) query.estado = data.estado;
    if (data?.interesado) query.interesado_id = data.interesado;
    const page = await context.getBase44().entities.Conversacion.filter(query, { sort: "-ultima_actividad", limit: 100 });
    return page.items || [];
  });

export const getConversacion = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const b = context.getBase44();
    const conversacion = await b.entities.Conversacion.get(data.id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!conversacion) return null;
    const [mensajes, vendedores] = await Promise.all([
      b.entities.Mensaje.filter({ conversacion_id: data.id }, { sort: "fecha", limit: 200 }),
      b.entities.Vendedor.list({ sort: "nombre", limit: 50 }),
    ]);
    const interesado = conversacion.interesado_id
      ? await b.entities.Interesado.get(conversacion.interesado_id).catch(() => null)
      : null;
    return { conversacion, mensajes: mensajes.items || [], interesado, vendedores: vendedores.items || [] };
  });

export const crearConversacion = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ canal: canalEnum, contacto_nombre: z.string().min(1).max(80), texto: z.string().min(1).max(1000) }))
  .handler(async ({ data, context }) => {
    const b = context.getBase44();
    const conversacion = await b.entities.Conversacion.create({
      canal: data.canal,
      contacto_nombre: data.contacto_nombre,
      contacto_handle: data.contacto_nombre,
      estado: "abierta",
      ultima_actividad: new Date().toISOString(),
    });
    await atenderMensaje(b, conversacion, data.texto);
    return { id: conversacion.id };
  });

export const enviarMensaje = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ conversacion_id: z.string(), texto: z.string().min(1).max(1000) }))
  .handler(async ({ data, context }) => {
    const b = context.getBase44();
    const conversacion = await b.entities.Conversacion.get(data.conversacion_id);
    const resultado = await atenderMensaje(b, conversacion, data.texto);
    return { mensaje: resultado.mensaje, espera: resultado.espera };
  });

/* ---------------- Interesados ---------------- */

export const listInteresados = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(
    z.object({ q: z.string().optional(), etapa: z.string().optional(), nivel: z.string().optional(), canal: z.string().optional() }).optional(),
  )
  .handler(async ({ data, context }) => {
    const query = {};
    if (data?.etapa) query.etapa = data.etapa;
    if (data?.nivel) query.nivel_interes = data.nivel;
    if (data?.canal) query.canal = data.canal;
    if (data?.q) {
      const rx = { $regex: data.q, $options: "i" };
      query.$or = [{ nombre: rx }, { modelo_interes: rx }, { resumen: rx }];
    }
    const page = await context.getBase44().entities.Interesado.filter(query, { sort: "-fecha_contacto", limit: 200 });
    return page.items || [];
  });

export const updateInteresado = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string(),
      nombre: z.string().optional(),
      telefono: z.string().optional(),
      modelo_interes: z.string().optional(),
      presupuesto: z.coerce.number().optional(),
      plazo_meses: z.coerce.number().optional(),
      nivel_interes: z.string().optional(),
      etapa: z.string().optional(),
      tipo_cliente: z.string().optional(),
      notas: z.string().optional(),
      proximo_seguimiento: z.string().optional(),
    }),
  )
  .handler(({ data: { id, ...patch }, context }) => context.getBase44().entities.Interesado.update(id, patch));

export const derivarInteresado = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string(), vendedor_id: z.string() }))
  .handler(async ({ data, context }) => {
    await requerirAdmin(context);
    const b = context.getBase44();
    const [interesado, vendedor] = await Promise.all([
      b.entities.Interesado.get(data.id),
      b.entities.Vendedor.get(data.vendedor_id),
    ]);
    if (!vendedor.email) {
      throw new Error("Cargá el email del vendedor en Equipo para que pueda ver su trabajo.");
    }
    const actualizado = await b.entities.Interesado.update(data.id, {
      vendedor_id: vendedor.id,
      vendedor_nombre: vendedor.nombre,
      vendedor_email: vendedor.email,
      etapa: "derivado",
    });
    const historial = await b.entities.Conversacion.filter({ interesado_id: data.id }, { limit: 200 }).catch(() => ({ items: [] }));
    const ids = (historial.items || []).map((c) => c.id);
    if (interesado.conversacion_id && !ids.includes(interesado.conversacion_id)) ids.push(interesado.conversacion_id);
    if (ids.length) {
      await b.entities.Conversacion.updateMany({ id: { $in: ids } }, { $set: { vendedor_email: vendedor.email } }).catch(() => null);
      await b.entities.Mensaje.updateMany({ conversacion_id: { $in: ids } }, { $set: { vendedor_email: vendedor.email } }).catch(() => null);
    }
    if (interesado.conversacion_id) {
      await b.entities.Conversacion.update(interesado.conversacion_id, {
        estado: "derivada",
        derivada: true,
        vendedor_email: vendedor.email,
      }).catch(() => null);
    }
    return actualizado;
  });

/* ---------------- Equipo ---------------- */

export const listVendedores = createServerFn({ method: "GET" }).middleware([requireUser]).handler(async ({ context }) => {
  const page = await context.getBase44().entities.Vendedor.list({ sort: "nombre", limit: 100 });
  return page.items || [];
});

export const saveVendedor = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().optional(),
      nombre: z.string().min(1),
      email: z.string().email(),
      telefono: z.string().optional(),
      especialidad: z.string().optional(),
      rol: z.enum(["administrador", "vendedor"]).optional(),
      activo: z.boolean().optional(),
    }),
  )
  .handler(async ({ data: { id, ...datos }, context }) => {
    await requerirAdmin(context);
    const b = context.getBase44();
    const email = datos.email.trim().toLowerCase();
    const previo = id ? await b.asServiceRole.entities.Vendedor.get(id).catch(() => null) : null;
    const ficha = id
      ? await b.entities.Vendedor.update(id, { ...datos, email })
      : await b.entities.Vendedor.create({ ...datos, email });

    if (previo?.email && previo.email !== email) {
      await sincronizarRolUsuario(b, previo.email, null);
    }
    await sincronizarRolUsuario(b, email, ficha.rol || "vendedor");
    return ficha;
  });

export const getMiAcceso = createServerFn({ method: "GET" }).middleware([requireUser]).handler(async ({ context }) => {
  const { esAdmin, rol, ficha } = await resolverAcceso(context);
  return { esAdmin, rol, nombre: ficha?.nombre || null, email: ficha?.email || null };
});

/* ---------------- Panel ---------------- */

const filas = (rows) => (Array.isArray(rows) ? rows : []);
const clave = (row, campo) => String(row[campo] ?? row._id ?? "");
const cantidad = (row) => Number(row.count ?? row.total ?? 0);

export const getPanel = createServerFn({ method: "GET" }).middleware([requireUser]).handler(async ({ context }) => {
  const b = context.getBase44();
  const ahora = new Date();
  const diaLocal = ahora.toLocaleDateString("en-CA", { timeZone: "America/Buenos_Aires" });
  const inicioDia = new Date(`${diaLocal}T00:00:00-03:00`);
  const hace24 = new Date(ahora.getTime() - 24 * 3600 * 1000);
  const hace7 = new Date(ahora.getTime() - 7 * 86400 * 1000);
  const hoy = diaLocal;

  const [contactosHoy, contactosSemana, mensajesHoy, porCanal, resueltas, derivadas, recientes, intenciones, etapas, calientes, seguimientos, espera] =
    await Promise.all([
      b.entities.Interesado.count({ fecha_contacto: { $gte: inicioDia.toISOString() } }),
      b.entities.Interesado.count({ fecha_contacto: { $gte: hace7.toISOString() } }),
      b.entities.Mensaje.count({ fecha: { $gte: inicioDia.toISOString() } }),
      b.entities.Conversacion.aggregate({ query: {}, groupBy: "canal" }),
      b.entities.Conversacion.count({ resuelta: true }),
      b.entities.Conversacion.count({ derivada: true }),
      b.entities.Mensaje.filter({ fecha: { $gte: hace24.toISOString() } }, { sort: "fecha", limit: 500 }),
      b.entities.Mensaje.aggregate({ query: { autor: "cliente" }, groupBy: "intencion" }),
      b.entities.Interesado.aggregate({ query: {}, groupBy: "etapa" }),
      b.entities.Interesado.filter({ nivel_interes: "caliente", etapa: { $nin: ["ganado", "perdido"] } }, { sort: "-fecha_contacto", limit: 4 }),
      b.entities.Interesado.filter({ etapa: { $nin: ["ganado", "perdido"] }, proximo_seguimiento: { $lte: hoy } }, { sort: "proximo_seguimiento", limit: 4 }),
      b.entities.Mensaje.aggregate({ query: { autor: "ia" }, avg: ["espera_segundos"] }),
    ]);

  const canales = filas(porCanal?.rows).map((r) => ({
    name: { whatsapp: "WhatsApp", instagram: "Instagram", facebook: "Facebook" }[clave(r, "canal")] || clave(r, "canal"),
    value: cantidad(r),
  }));

  const conteoEtapas = Object.fromEntries(filas(etapas?.rows).map((r) => [clave(r, "etapa"), cantidad(r)]));
  const contactosTotales = filas(etapas?.rows).reduce((acc, r) => acc + cantidad(r), 0) || contactosSemana;

  const horas = [];
  for (let i = 23; i >= 0; i--) {
    const h = new Date(ahora.getTime() - i * 3600 * 1000);
    horas.push({ key: h.getHours(), hora: `${String(h.getHours()).padStart(2, "0")}:00`, mensajes: 0 });
  }
  (recientes?.items || []).forEach((m) => {
    const fecha = new Date(m.fecha);
    if (Number.isNaN(fecha.getTime())) return;
    const slot = horas.find((h) => h.key === fecha.getHours());
    if (slot) slot.mensajes += 1;
  });

  const promedio = filas(espera?.rows)[0];
  const segundos = Number(promedio?.avg_espera_segundos ?? promedio?.avg ?? 0);

  return {
    contactos: { hoy: contactosHoy, semana: contactosSemana },
    mensajes: { hoy: mensajesHoy, porHora: horas.map(({ hora, mensajes }) => ({ hora, mensajes })) },
    respuestaPromedio: segundos >= 60 ? `${Math.round(segundos / 60)} min` : `${Math.max(Math.round(segundos), 0)} s`,
    resueltas: { resueltas, derivadas },
    canales,
    conversion: [
      { label: "Contactos", value: contactosTotales },
      { label: "Calificados", value: (conteoEtapas.calificado || 0) + (conteoEtapas.derivado || 0) + (conteoEtapas.negociacion || 0) + (conteoEtapas.ganado || 0) },
      { label: "Derivados a vendedor", value: (conteoEtapas.derivado || 0) + (conteoEtapas.negociacion || 0) + (conteoEtapas.ganado || 0) },
      { label: "Ventas cerradas", value: conteoEtapas.ganado || 0 },
    ],
    intenciones: filas(intenciones?.rows)
      .map((r) => ({ intencion: { precio: "Precio", cuotas: "Cuotas", colores: "Colores", stock: "Stock", ficha: "Ficha técnica", otro: "Otras" }[clave(r, "intencion")] || clave(r, "intencion"), total: cantidad(r) }))
      .sort((a, b2) => b2.total - a.total)
      .slice(0, 5),
    calientes: calientes.items || [],
    seguimientos: seguimientos.items || [],
  };
});

/* ---------------- Demo pública (sin registro) ---------------- */

const CANAL_NOMBRE = { whatsapp: "WhatsApp", instagram: "Instagram", facebook: "Facebook" };
const INTENCION_NOMBRE = { precio: "Precio", cuotas: "Cuotas", colores: "Colores", stock: "Stock", ficha: "Ficha técnica", otro: "Otras" };

export const getDemoPanel = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const b = context.getBase44().asServiceRole;
  const ahora = new Date();
  const diaLocal = ahora.toLocaleDateString("en-CA", { timeZone: "America/Buenos_Aires" });
  const inicioDia = new Date(`${diaLocal}T00:00:00-03:00`);
  const hace24 = new Date(ahora.getTime() - 24 * 3600 * 1000);

  const [convPage, mensajePage, leadPage] = await Promise.all([
    b.entities.Conversacion.filter({ demo: true }, { sort: "-ultima_actividad", limit: 100 }),
    b.entities.Mensaje.filter({ demo: true, fecha: { $gte: hace24.toISOString() } }, { sort: "fecha", limit: 500 }),
    b.entities.Interesado.filter({ demo: true }, { sort: "-fecha_contacto", limit: 100 }),
  ]);

  const conversaciones = convPage.items || [];
  const mensajes = mensajePage.items || [];
  const leads = leadPage.items || [];

  const abierto = (l) => !["ganado", "perdido"].includes(l.etapa);
  const contar = (lista, campo) =>
    lista.reduce((acc, x) => {
      const k = x[campo] || "otro";
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});

  const horaBA = (fecha) =>
    Number(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "America/Buenos_Aires",
        hour: "2-digit",
        hourCycle: "h23",
      }).format(fecha),
    );

  const porHora = [];
  for (let i = 23; i >= 0; i--) {
    const clave = (horaBA(ahora) - i + 24) % 24;
    porHora.push({ hora: `${String(clave).padStart(2, "0")}:00`, clave, mensajes: 0 });
  }
  mensajes.forEach((m) => {
    const f = new Date(m.fecha);
    if (Number.isNaN(f.getTime())) return;
    const slot = porHora.find((h) => h.clave === horaBA(f));
    if (slot) slot.mensajes += 1;
  });

  const etapas = contar(leads, "etapa");
  const canales = contar(conversaciones, "canal");
  const intenciones = contar(mensajes.filter((m) => m.autor === "cliente"), "intencion");
  const esperas = mensajes.map((m) => Number(m.espera_segundos)).filter((n) => Number.isFinite(n) && n > 0);
  const promedioSeg = esperas.length ? Math.round(esperas.reduce((a, v) => a + v, 0) / esperas.length) : 0;

  return {
    contactos: { hoy: leads.filter((l) => l.fecha_contacto && new Date(l.fecha_contacto) >= inicioDia).length, total: leads.length },
    mensajes: { hoy: mensajes.length, porHora: porHora.map(({ hora, mensajes: total }) => ({ hora, mensajes: total })) },
    respuestaPromedio: promedioSeg >= 60 ? `${Math.round(promedioSeg / 60)} min` : `${promedioSeg} s`,
    resueltas: {
      resueltas: conversaciones.filter((c) => c.resuelta).length,
      derivadas: conversaciones.filter((c) => c.derivada).length,
    },
    canales: Object.entries(canales).map(([k, v]) => ({ name: CANAL_NOMBRE[k] || k, value: v })),
    conversion: [
      { label: "Contactos", value: leads.length },
      {
        label: "Calificados",
        value: ["calificado", "derivado", "negociacion", "ganado"].reduce((s, k) => s + (etapas[k] || 0), 0),
      },
      {
        label: "Derivados a vendedor",
        value: ["derivado", "negociacion", "ganado"].reduce((s, k) => s + (etapas[k] || 0), 0),
      },
      { label: "Ventas cerradas", value: etapas.ganado || 0 },
    ],
    intenciones: Object.entries(intenciones)
      .map(([k, v]) => ({ intencion: INTENCION_NOMBRE[k] || k, total: v }))
      .sort((a, b2) => b2.total - a.total)
      .slice(0, 5),
    recientes: conversaciones.slice(0, 6).map((c) => ({
      id: c.id,
      canal: c.canal,
      nombre: c.contacto_nombre || "Contacto",
      ultimo_mensaje: c.ultimo_mensaje || "",
      estado: c.estado,
    })),
    calientes: leads.filter((l) => l.nivel_interes === "caliente" && abierto(l)).slice(0, 4).map((l) => ({
      id: l.id,
      nombre: l.nombre,
      canal: l.canal,
      nivel_interes: l.nivel_interes,
      modelo_interes: l.modelo_interes,
      presupuesto: l.presupuesto,
      plazo_meses: l.plazo_meses,
    })),
  };
});