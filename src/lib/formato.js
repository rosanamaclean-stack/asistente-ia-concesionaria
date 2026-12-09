// Formato propio (sin toLocaleString) para que servidor y navegador coincidan.
export const pesos = (n) => {
  if (n === null || n === undefined || n === "") return "—";
  const [entero, decimales] = Number(n).toFixed(2).split(".");
  const conMiles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `$${decimales === "00" ? conMiles : `${conMiles},${decimales}`}`;
};

export function hace(iso) {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diff)) return "—";
  const min = Math.round(diff / 60000);
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const hs = Math.round(min / 60);
  if (hs < 24) return `hace ${hs} h`;
  const dias = Math.round(hs / 24);
  return dias === 1 ? "ayer" : `hace ${dias} días`;
}

export function hora(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
}