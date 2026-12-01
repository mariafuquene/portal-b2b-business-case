# HU-112 en Postman: paso a paso

**Ver los resultados sin instalar nada:** [resultados interactivos](https://mariafuquene.github.io/portal-b2b-business-case/postman/resultados.html)

## Qué vamos a probar

Que el descuento de la HU-112 se calcule como dice la regla, y que la prueba **detecte el error del piloto**: el servicio aplicó 30 % donde iba 3 %.

Los mismos 9 casos de prueba se corren dos veces:

1. **Piloto:** una versión que repite el error. Se espera que fallen TC-01, TC-02, TC-07 y TC-08.
2. **Corregido:** la regla bien aplicada. Se espera que pasen todos.

Las pruebas van contra un **servicio simulado** que corre en el computador de quien las ejecuta, porque no tengo acceso al sistema real. Demuestran cómo se comprueba la regla; no certifican el sistema de la empresa.

| Criterio | Caso | Qué se comprueba |
|---|---|---|
| CA-01 | TC-01, TC-02 | Mayorista: 3 % |
| CA-02 | TC-03 | Tienda: 0 % |
| CA-03 | TC-04 | Producto en promoción: sin descuento |
| CA-04 | TC-08 | Mayorista que supera $5.000.000: 8 % |
| CA-05 | TC-09 | Tienda que supera $5.000.000: 5 % |
| CA-06 | TC-07 | $5.000.000 exactos: no recibe el 5 % |
| CA-07 | TC-05 | Sin token: 401 y ningún dato |
| CA-08 | TC-06 (4 variantes) | Datos inválidos: error y ningún precio |

Son 9 casos, 12 consultas y 39 comprobaciones.

## Paso a paso

Necesitas [Node.js](https://nodejs.org) y la aplicación de escritorio de Postman. Descarga el repositorio con **Code → Download ZIP** y descomprímelo.

### 1. Inicia el servicio simulado

En la carpeta `postman`, doble clic en `iniciar-servicio.bat` (Windows) o, en cualquier sistema:

```
node servidor-simulado.js
```

Debe decir «Servicio simulado listo». Deja esa ventana abierta.

### 2. Importa los archivos

En Postman, usa el ícono de importar: la bandeja con una flecha, junto al **+**.

![Ícono de importar en Postman](capturas/1-importar.png)

Importa estos tres archivos:

- `HU-112.postman_collection.json`
- `1-piloto.postman_environment.json`
- `2-corregido.postman_environment.json`

### 3. Elige el ambiente y abre el TC-02

Arriba a la derecha, elige **HU-112 · 1 Piloto (con el error)**. Abre la carpeta 1 y el TC-02.

![Colección importada, con el ambiente 1 Piloto y el TC-02 abierto](capturas/2-coleccion-y-ambiente.png)

### 4. Envía la consulta y mira Test Results

Clic en **Send** y luego en **Test Results**. El servicio responde 200, pero el precio está mal: llegó 0.3 y se esperaba 0.03; llegó 8750 y se esperaba 12125.

![TC-02 con el error: una comprobación pasa y dos fallan](capturas/3-tc-02-con-error.png)

### 5. Corre todos los casos

En la colección: **⋯ → Run**. Deja todo como está y dale **Start run**.

![Pantalla para correr los 12 casos](capturas/4-correr-coleccion.png)

### 6. Resultado con el error: 30 pasan y 9 fallan

Que fallen es lo esperado: la prueba está detectando el error.

![Resultado del piloto: 30 pasan y 9 fallan](capturas/5-resultado-piloto.png)

### 7. Cambia a Corregido y corre otra vez: 39 pasan y 0 fallan

Elige **HU-112 · 2 Corregido**, clic en **New Run** y **Start run**.

![Resultado corregido: 39 pasan y 0 fallan](capturas/6-resultado-corregido.png)

El 401 y los 400 se ven en rojo por el color que Postman les da a esos códigos. No son fallas: son la respuesta que se espera.

## Resumen

| Ambiente | Casos que pasan | Comprobaciones que pasan |
|---|---|---|
| 1 Piloto (con el error) | 5 de 9 | 30 de 39 |
| 2 Corregido | 9 de 9 | 39 de 39 |

## Qué es dato y qué es supuesto

- **Datos del caso:** la consulta, el cliente 4587, el producto PRD-2201, el precio de $12.500, el 30 % del piloto y la regla de descuentos.
- **Por confirmar con Laura:** los supuestos S1 a S7. **Por verificar en Odoo:** que el cliente 4587 sea mayorista (S8). **Por confirmar con backend:** el código 400 del TC-06.
- **Ilustrativos:** los clientes 5120 (tienda) y 7001 (sin tipo), el producto PRD-3300 (en promoción), el token y la ruta `/pedidos/total`. En la HU-112, TC-01, TC-07, TC-08 y TC-09 se prueban en el portal; aquí se comprueba el mismo cálculo.
