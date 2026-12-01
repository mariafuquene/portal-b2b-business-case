/* Servicio de precios SIMULADO para probar la HU-112 en Postman.
   No es el servicio real de la empresa: imita la regla del caso con datos de prueba.
   Solo funciona en este computador (127.0.0.1). No necesita instalar nada más que Node.

   Iniciar:  node servidor-simulado.js
   Con el error del piloto:  http://127.0.0.1:3112/piloto
   Corregido:                http://127.0.0.1:3112/corregido                        */

const http = require("http");
const PUERTO = 3112;
const TOKEN = "token-de-prueba-hu112"; // inventado para esta prueba

// Datos de prueba
const CLIENTES = {
  4587: { tipo: "mayorista" }, // supuesto S8: se verifica en Odoo
  5120: { tipo: "tienda" },    // ilustrativo
  7001: { tipo: "" },          // ilustrativo: cliente sin tipo reconocido
};
const PRODUCTOS = {
  "PRD-2201": { precio: 12500, promocion: false }, // dato del caso
  "PRD-3300": { precio: 12500, promocion: true },  // ilustrativo: en promoción
};
const UMBRAL = 5000000;

// Regla de negocio (correo de Laura) + supuestos S1 a S7 por confirmar
function porTipo(cliente, version) {
  if (cliente.tipo === "mayorista") return version === "piloto" ? 0.30 : 0.03; // aquí está el error del piloto
  if (cliente.tipo === "tienda") return 0;
  return null; // S6: sin tipo reconocido no hay descuento por defecto
}

// Reúne lo que necesitan las dos rutas. Devuelve { error } o los datos válidos.
function validar(q) {
  const cantidad = Number(q.get("cantidad"));
  const cliente = CLIENTES[q.get("cliente_id")];
  const producto = PRODUCTOS[q.get("producto_id")];
  if (!Number.isInteger(cantidad) || cantidad <= 0) return { error: "La cantidad debe ser un número entero mayor que cero" };
  if (!cliente) return { error: "El cliente no existe" };
  if (!producto) return { error: "El producto no existe" };
  if (!cliente.tipo) return { error: "El cliente no tiene un tipo reconocido" };
  return { cantidad, cliente, producto };
}

http.createServer((req, res) => {
  const responde = (estado, cuerpo) => {
    res.writeHead(estado, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(cuerpo));
  };
  const url = new URL(req.url, "http://127.0.0.1");
  const m = url.pathname.match(/^\/(piloto|corregido)\/api\/v1\/(precios|pedidos\/total)$/);
  if (!m || req.method !== "GET") return responde(404, { error: "Ruta no encontrada" });

  // Seguridad: sin token válido no se entrega ningún dato (CA-07)
  if (req.headers.authorization !== "Bearer " + TOKEN) return responde(401, { error: "No autorizado" });

  const [, version, ruta] = m;
  const d = validar(url.searchParams);
  if (d.error) return responde(400, { error: d.error });

  const base = d.producto.precio;
  const descuentoTipo = d.producto.promocion ? 0 : porTipo(d.cliente, version);

  if (ruta === "precios") // la consulta del caso
    return responde(200, { precio_base: base, descuento: descuentoTipo, precio_final: Math.round(base * (1 - descuentoTipo)) });

  // Total del pedido (ruta ilustrativa: en la HU-112 estos casos se prueban en el portal)
  const subtotal = base * d.cantidad;
  const adicional = !d.producto.promocion && subtotal > UMBRAL ? 0.05 : 0; // "superiores a": el borde exacto no lo recibe
  const descuento = Number((descuentoTipo + adicional).toFixed(2));        // S2: se suman
  responde(200, { precio_unitario: Math.round(base * (1 - descuento)), subtotal, descuento, total: Math.round(subtotal * (1 - descuento)) });
}).on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? "El servicio ya está corriendo en otra ventana: puedes usar Postman." : e.message);
  process.exitCode = 1;
}).listen(PUERTO, "127.0.0.1", () => {
  console.log("Servicio simulado listo. No cierres esta ventana.");
  console.log("  Con el error del piloto: http://127.0.0.1:" + PUERTO + "/piloto");
  console.log("  Corregido:               http://127.0.0.1:" + PUERTO + "/corregido");
});
