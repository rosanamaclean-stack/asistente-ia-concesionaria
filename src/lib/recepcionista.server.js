const ESQUEMA = {
  type: "object",
  properties: {
    respuesta: { type: "string" },
    intencion: { type: "string", enum: ["precio", "cuotas", "colores", "stock", "ficha", "otro"] },
    resuelta: { type: "boolean" },
    derivar: { type: "boolean" },
    nombre: { anyOf: [{ type: "string" }, { type: "null" }] },
    modelo_interes: { anyOf: [{ type: "string" }, { type: "null" }] },
    presupuesto: { anyOf: [{ type: "number" }, { type: "null" }] },
    plazo_meses: { anyOf: [{ type: "number" }, { type: "null" }] },
    nivel_interes: { type: "string", enum: ["frio", "tibio", "caliente"] },
    tipo_cliente: { type: "string", enum: ["particular", "empresa"] },
    resumen: { type: "string" },
  },
  required: ["respuesta", "intencion", "resuelta", "derivar", "nivel_interes", "tipo_cliente", "resumen"],
};

const formatoPrecio = (n) => `$${Number(n || 0).toLocaleString("es-AR")}`;

function catalogoTexto(motos) {
  if (!motos.length) return "No hay modelos cargados en el catálogo.";
  return motos
    .map((m) => {
      const cuotas = m.cuotas
        ? `financiación ${m.cuotas} cuotas, anticipo ${formatoPrecio(m.anticipo)}, cuota mensual ${formatoPrecio(m.cuota_mensual)}`
        : "sin financiación cargada";
      return `- ${m.marca} ${m.modelo} (${m.anio || ""}, ${m.cilindrada || "?"}cc, ${m.tipo || "n/d"}): precio ${formatoPrecio(m.precio)}; ${cuotas}; colores ${(m.colores || []).join(", ") || "n/d"}; stock ${m.stock ?? 0} unidades; ${m.descripcion || ""}`;
    })
    .join("\n");
}

function historialTexto(mensajes) {
  if (!mensajes.length) return "(sin mensajes previos)";
  return mensajes
    .map((m) => `${m.autor === "cliente" ? "Cliente" : m.autor === "ia" ? "Sofía (IA)" : "Vendedor"}: ${m.contenido}`)
    .join("\n");
}

export async function atenderMensaje(base44, conversacion, texto) {
  const ahora = new Date().toISOString();

  await base44.entities.Mensaje.create({
    conversacion_id: conversacion.id,
    vendedor_email: conversacion.vendedor_email || undefined,
    autor: "cliente",
    contenido: texto,
    fecha: ahora,
  });

  const [previos, catalogo] = await Promise.all([
    base44.entities.Mensaje.filter({ conversacion_id: conversacion.id }, { sort: "-fecha", limit: 12 }),
    base44.entities.Moto.filter({ activo: true }, { sort: "precio", limit: 60 }),
  ]);
  const motos = catalogo.items || [];
  const historial = [...(previos.items || [])].reverse();

  const prompt = `Sos Sofía, la recepcionista virtual de Motos del Sur, una concesionaria de motos. Atendés consultas por WhatsApp, Instagram y Facebook, 24 horas.

CATÁLOGO REAL (única fuente de verdad, no inventes modelos, precios ni stock):
${catalogoTexto(motos)}

HISTORIAL DE LA CONVERSACIÓN:
${historialTexto(historial)}

CANAL: ${conversacion.canal}. NOMBRE DEL CONTACTO: ${conversacion.contacto_nombre || "desconocido"}.

TAREA: responder el último mensaje del cliente.
Reglas:
- Respondé en español rioplatense, cercano y profesional. Máximo 55 palabras. Podés usar hasta 2 emojis.
- Usá SOLO datos del catálogo. Si preguntan por un modelo que no está, ofrecé los más parecidos del catálogo.
- Si el cliente muestra intención concreta de compra (quiere señar, probar, que lo llamen, dejar sus datos), marcalo derivar=true y pedile el nombre si no lo tenés.
- Detectá la intención principal y completá los datos del interesado con lo que surja del chat (modelo del catálogo, presupuesto en pesos, plazo en meses, nombre, si es particular o empresa).
- resuelta=true solo si tu respuesta resuelve la consulta sin ayuda humana.
- resumen: 1 o 2 líneas para el vendedor con lo que el cliente busca y su nivel de interés (alto, medio o bajo). Nunca uses las palabras "frío", "tibio" ni "caliente".
- Si el cliente saluda o no pregunta nada concreto, respondé con un saludo breve y preguntá qué modelo le interesa.`;

  const inicio = Date.now();
  const r = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: ESQUEMA,
  });
  const espera = Math.max(1, Math.round((Date.now() - inicio) / 1000));

  const respuesta = typeof r === "string" ? JSON.parse(r) : r;
  const contenido = respuesta?.respuesta?.trim() || "Perdón, no te entendí. ¿Me contás qué modelo te interesa?";

  await base44.entities.Mensaje.create({
    conversacion_id: conversacion.id,
    vendedor_email: conversacion.vendedor_email || undefined,
    autor: "ia",
    contenido,
    intencion: respuesta?.intencion || "otro",
    fecha: new Date().toISOString(),
    espera_segundos: espera,
    resuelta: !!respuesta?.resuelta,
  });

  const datos = {};
  if (respuesta?.nombre) datos.nombre = respuesta.nombre;
  if (respuesta?.modelo_interes) datos.modelo_interes = respuesta.modelo_interes;
  if (respuesta?.presupuesto) datos.presupuesto = Number(respuesta.presupuesto);
  if (respuesta?.plazo_meses) datos.plazo_meses = Number(respuesta.plazo_meses);
  if (respuesta?.nivel_interes) datos.nivel_interes = respuesta.nivel_interes;
  if (respuesta?.tipo_cliente) datos.tipo_cliente = respuesta.tipo_cliente;
  if (respuesta?.resumen) datos.resumen = respuesta.resumen;

  let interesado = null;
  if (conversacion.interesado_id) {
    interesado = await base44.entities.Interesado.get(conversacion.interesado_id).catch(() => null);
  }
  if (interesado) {
    if (respuesta?.derivar && interesado.etapa === "nuevo") datos.etapa = "calificado";
    interesado = await base44.entities.Interesado.update(interesado.id, datos);
  } else {
    const seguimiento = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    interesado = await base44.entities.Interesado.create({
      nombre: respuesta?.nombre || conversacion.contacto_nombre || "Contacto sin nombre",
      canal: conversacion.canal,
      vendedor_email: conversacion.vendedor_email || undefined,
      fecha_contacto: ahora,
      proximo_seguimiento: seguimiento,
      etapa: respuesta?.derivar ? "calificado" : "nuevo",
      conversacion_id: conversacion.id,
      ...datos,
    });
  }

  const vendedorEmail = interesado.vendedor_email || conversacion.vendedor_email || null;
  if (vendedorEmail && vendedorEmail !== conversacion.vendedor_email) {
    await base44.entities.Mensaje.updateMany(
      { conversacion_id: conversacion.id },
      { $set: { vendedor_email: vendedorEmail } },
    ).catch(() => null);
  }

  const actualizada = await base44.entities.Conversacion.update(conversacion.id, {
    interesado_id: interesado.id,
    vendedor_email: vendedorEmail || undefined,
    ultimo_mensaje: contenido,
    ultima_actividad: new Date().toISOString(),
    intencion: respuesta?.intencion || "otro",
    resuelta: !!respuesta?.resuelta,
    estado: respuesta?.derivar ? "derivada" : "abierta",
  });

  return { conversacion: actualizada, interesado, mensaje: contenido, espera };
}