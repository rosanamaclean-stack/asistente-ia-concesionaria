import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";

// Escenarios de ejemplo que rota día a día la tarea programada.
const ESCENARIOS = [
  {
    canal: "whatsapp",
    nombre: "Mauro Benítez",
    handle: "+54 9 11 5566-2211",
    tipo_cliente: "particular",
    modelo: "Corven Triax 150",
    presupuesto: 2850000,
    plazo: 18,
    nivel: "caliente",
    etapa: "calificado",
    intencion: "precio",
    resumen: "Consulta por precio y colores de la Triax 150, con intención de reservar. Interés alto.",
    mensajes: [
      ["Hola, buenas! Cuánto está la Corven Triax 150?", null, null],
      ["¡Hola! 👋 La Corven Triax 150 2024 está $2.850.000. Tenemos financiación en 18 cuotas con anticipo de $850.000 y cuota mensual de $128.000. ¿Te paso la ficha técnica?", "precio", 42],
      ["Sí, y qué colores hay?", null, null],
      ["En stock hay rojo y negro, 4 unidades disponibles. Si querés te reservo una y te paso el contacto de un asesor. ¿Me dejás tu nombre?", "colores", 38],
    ],
  },
  {
    canal: "instagram",
    nombre: "Camila Rossi",
    handle: "@camila.rossi",
    tipo_cliente: "particular",
    modelo: "Zanella Styler 125",
    presupuesto: 1980000,
    plazo: 24,
    nivel: "tibio",
    etapa: "nuevo",
    intencion: "cuotas",
    resumen: "Compara planes de 12 y 24 cuotas para la Styler 125. Interés medio.",
    mensajes: [
      ["holaa, se puede financiar la Zanella Styler 125?", null, null],
      ["¡Hola Camila! Sí 😊 La Styler 125 2024 está $1.980.000, con 12 cuotas de $95.000 y anticipo de $620.000. ¿Te sirve ese plan?", "cuotas", 35],
      ["y con 24 cuotas?", null, null],
      ["Con 24 cuotas queda en $62.000 por mes, con anticipo de $780.000. ¿Querés que un asesor te arme la simulación exacta?", "cuotas", 41],
    ],
  },
  {
    canal: "facebook",
    nombre: "Federico Paz",
    handle: "Federico Paz",
    tipo_cliente: "particular",
    modelo: "Motomel Skua 150",
    presupuesto: 2240000,
    plazo: 12,
    nivel: "caliente",
    etapa: "calificado",
    intencion: "stock",
    resumen: "Pide entrega inmediata de una Skua 150 azul. Interés alto.",
    mensajes: [
      ["Buenas, tienen la Motomel Skua 150 en stock?", null, null],
      ["¡Buenas! Sí, tenemos 6 unidades de la Skua 150 2024 a $2.240.000. Colores: negro, rojo y azul. ¿Te gustaría verla en el salón?", "stock", 33],
      ["me queda lejos, hay azul para entrega inmediata?", null, null],
      ["Sí, hay 2 azules con entrega inmediata 🏍️ Te puedo reservar una por 48 horas sin cargo. ¿Te la reservo?", "stock", 36],
    ],
  },
  {
    canal: "whatsapp",
    nombre: "Logística Norte SRL",
    handle: "+54 9 11 4477-8890",
    tipo_cliente: "empresa",
    modelo: "Corven Triax 150 Cargo x3",
    presupuesto: 8940000,
    plazo: 24,
    nivel: "caliente",
    etapa: "derivado",
    intencion: "ficha",
    resumen: "Flota de 3 motos de trabajo con factura A. Pidió cotización formal.",
    mensajes: [
      ["Necesitamos cotización por 3 motos de trabajo para reparto, con factura A.", null, null],
      ["¡Hola! Para flotas trabajamos con la Corven Triax 150 Cargo, $2.980.000 cada una, con factura A y service incluido el primer año. Te derivo con un asesor comercial 📄", "ficha", 58],
      ["Perfecto, mi nombre es Gustavo Peralta, de Logística Norte.", null, null],
      ["Gracias Gustavo, ya le paso tus datos al asesor. Te contactan hoy mismo por la cotización.", "otro", 44],
    ],
  },
  {
    canal: "whatsapp",
    nombre: "Sofía Aguirre",
    handle: "+54 9 11 6622-1034",
    tipo_cliente: "particular",
    modelo: "Keller Crono Pro",
    presupuesto: 3450000,
    plazo: 18,
    nivel: "caliente",
    etapa: "derivado",
    intencion: "ficha",
    resumen: "Quiere señar una Crono Pro. Lista para cerrar con asesor.",
    mensajes: [
      ["Quiero señar una Keller Crono Pro, cómo hago?", null, null],
      ["¡Hola Sofía! La Crono Pro 2024 está $3.450.000 y la seña es de $200.000, que se descuenta del saldo. Te derivo con un asesor para coordinar el pago ✅", "ficha", 46],
      ["Dale, mi celular es el de este chat.", null, null],
      ["Listo, ya quedó registrado. Un asesor te escribe en breve para confirmar la seña.", "otro", 39],
    ],
  },
  {
    canal: "instagram",
    nombre: "Nahuel Duarte",
    handle: "@nahu.duarte",
    tipo_cliente: "particular",
    modelo: "Gilera Smash 110",
    presupuesto: 1690000,
    plazo: 12,
    nivel: "tibio",
    etapa: "nuevo",
    intencion: "colores",
    resumen: "Pidió fotos de la Smash 110 blanca. Interés medio.",
    mensajes: [
      ["hola, la Gilera Smash viene en blanco?", null, null],
      ["¡Hola Nahuel! La Smash 110 2024 viene en rojo, negro y blanco. Tenemos 3 blancas en stock a $1.690.000. ¿Querés que te pase fotos?", "colores", 28],
      ["sí, mandame fotos", null, null],
      ["Te las paso por acá en un momento 📸 Mientras tanto, ¿te interesa saber la financiación?", "otro", 31],
    ],
  },
  {
    canal: "facebook",
    nombre: "Vanina Ledesma",
    handle: "Vanina Ledesma",
    tipo_cliente: "particular",
    modelo: "Honda Wave 110",
    presupuesto: 2450000,
    plazo: 18,
    nivel: "tibio",
    etapa: "calificado",
    intencion: "cuotas",
    resumen: "Consulta cuotas de la Wave 110 y envío al interior. Interés medio.",
    mensajes: [
      ["Hola, hacen envíos al interior? Me interesa la Wave 110.", null, null],
      ["¡Hola! Sí, enviamos a todo el país con costo según la provincia 🚚 La Wave 110 2024 está $2.450.000, con 18 cuotas de $112.000 y anticipo de $730.000.", "cuotas", 37],
      ["y cuánto tarda el envío?", null, null],
      ["Entre 3 y 5 días hábiles una vez acreditado el pago. ¿Querés que te pase el costo exacto a tu localidad?", "otro", 40],
    ],
  },
  {
    canal: "whatsapp",
    nombre: "Sebastián Moyano",
    handle: "+54 9 11 3344-7788",
    tipo_cliente: "particular",
    modelo: "Motomel Blitz 110",
    presupuesto: 1480000,
    plazo: 12,
    nivel: "tibio",
    etapa: "nuevo",
    intencion: "precio",
    resumen: "Pide precio de contado de la Blitz 110. Interés medio.",
    mensajes: [
      ["Buenas, precio de contado de la Blitz 110?", null, null],
      ["¡Hola! La Motomel Blitz 110 2024 de contado está $1.480.000, patentada y con service inicial incluido 🏍️", "precio", 30],
      ["Tienen en negro?", null, null],
      ["Sí, hay negro y rojo, con entrega inmediata. ¿Te reservo una o preferís pasar por el salón?", "stock", 34],
    ],
  },
];

const pad = (n) => String(n).padStart(2, "0");
const OFFSET_MS = 3 * 3600 * 1000; // Buenos Aires, UTC-3 todo el año

export const Route = createFileRoute("/api/demo-mensajes")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        if (context.user.role !== "admin") {
          return Response.json({ error: "Sólo un administrador puede cargar la demo." }, { status: 403 });
        }
        const body = await request.json().catch(() => ({}));
        const b = context.getBase44();

        const local = new Date(Date.now() - OFFSET_MS);
        const dia = local.toISOString().slice(0, 10);
        const minutoActual = local.getUTCHours() * 60 + local.getUTCMinutes();
        const inicio = `${dia}T00:00:00-03:00`;

        if (!body?.forzar) {
          const yaHay = await b.entities.Mensaje.count({ fecha: { $gte: inicio } });
          if (yaHay > 0) return Response.json({ skipped: true, motivo: "Ya hay mensajes cargados hoy.", mensajes: yaHay });
        }

        const hora = (min) => `${dia}T${pad(Math.floor(min / 60))}:${pad(min % 60)}:00-03:00`;
        const diaNumero = Math.floor(new Date(`${dia}T00:00:00Z`).getTime() / 86400000);
        const elegidos = [0, 1, 2, 3].map((i) => ESCENARIOS[(diaNumero + i) % ESCENARIOS.length]);
        const bases = elegidos.map((_, i) => Math.max(10, minutoActual - (i * 45 + 20)));

        const vendedor = (await b.entities.Vendedor.list({ sort: "nombre", limit: 1 })).items[0] || null;

        const creadas = await b.entities.Conversacion.bulkCreate(
          elegidos.map((e, i) => ({
            demo: true,
            canal: e.canal,
            contacto_nombre: e.nombre,
            contacto_handle: e.handle,
            estado: e.etapa === "derivado" ? "derivada" : "abierta",
            derivada: e.etapa === "derivado",
            intencion: e.intencion,
            resuelta: e.etapa !== "derivado",
            ultimo_mensaje: e.mensajes[3][0],
            ultima_actividad: hora(bases[i] + 6),
            vendedor_email: e.etapa === "derivado" ? vendedor?.email : undefined,
          })),
        );

        const mensajes = [];
        creadas.forEach((c, i) => {
          const e = elegidos[i];
          const horarios = [bases[i], bases[i], bases[i] + 6, bases[i] + 6];
          e.mensajes.forEach(([contenido, intencion, espera], j) => {
            const autor = j % 2 === 0 ? "cliente" : "ia";
            mensajes.push({
              demo: true,
              conversacion_id: c.id,
              vendedor_email: c.vendedor_email || undefined,
              autor,
              contenido,
              intencion: intencion || undefined,
              fecha: hora(horarios[j]),
              espera_segundos: espera || undefined,
              resuelta: autor === "ia" ? e.etapa !== "derivado" : undefined,
            });
          });
        });
        await b.entities.Mensaje.bulkCreate(mensajes);

        const interesados = await b.entities.Interesado.bulkCreate(
          elegidos.map((e, i) => ({
            demo: true,
            nombre: e.nombre,
            telefono: e.handle,
            canal: e.canal,
            tipo_cliente: e.tipo_cliente,
            modelo_interes: e.modelo,
            presupuesto: e.presupuesto,
            plazo_meses: e.plazo,
            nivel_interes: e.nivel,
            etapa: e.etapa,
            resumen: e.resumen,
            fecha_contacto: hora(bases[i]),
            proximo_seguimiento: dia,
            conversacion_id: creadas[i].id,
            vendedor_id: e.etapa === "derivado" ? vendedor?.id : undefined,
            vendedor_nombre: e.etapa === "derivado" ? vendedor?.nombre : undefined,
            vendedor_email: e.etapa === "derivado" ? vendedor?.email : undefined,
          })),
        );

        await b.entities.Conversacion.bulkUpdate(
          creadas.map((c, i) => ({ id: c.id, interesado_id: interesados[i].id })),
        );

        return Response.json({
          dia,
          conversaciones: creadas.length,
          mensajes: mensajes.length,
          interesados: interesados.length,
        });
      },
    },
  },
});