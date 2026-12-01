# Portal B2B de Pedidos

Prueba técnica para **Scrum Analyst & QA Tester** · Inteligencias 2026 S.A.S. · María Fúquene

> **Diagnostiqué → Decidí → Lo arreglo así → Así sabrán que funcionó**

## Qué hay aquí

| Entregable | Ver en el navegador | Archivo |
|---|---|---|
| **Presentación interactiva** (10 diapositivas y 5 de respaldo) | [Abrir la presentación](https://mariafuquene.github.io/portal-b2b-business-case/) | [index.html](index.html) |
| **HU-112 reescrita** con criterios de aceptación y casos de prueba | [Abrir la HU-112](https://mariafuquene.github.io/portal-b2b-business-case/hu-112/HU-112_Maria_Fuquene.html) | [PDF](hu-112/HU-112_Maria_Fuquene.pdf) · [HTML](hu-112/HU-112_Maria_Fuquene.html) |
| **Casos de prueba en Postman** | [Abrir los resultados](https://mariafuquene.github.io/portal-b2b-business-case/postman/resultados.html) | [Paso a paso](postman/README.md) |

**Cómo usar la presentación:** avanza con `→` y retrocede con `←`. Con `R` se abre el respaldo y con `F`, la pantalla completa. Las escenas se pueden tocar y arrastrar.

## HU-112

**Antes:** «Que el portal calcule bien los descuentos».

### Historia de usuario

**Como** distribuidor, **quiero** ver en el portal el precio final con el descuento que me corresponde según mi tipo de cliente, el valor de mi pedido y si el producto está en promoción, **para** pagar el precio correcto desde el principio y confiar en los pedidos que hago por el portal.

### Criterios de aceptación

| ID | Dado que | Cuando | Entonces | Caso |
|---|---|---|---|---|
| CA-01 | soy distribuidor mayorista y el producto no está en promoción | consulto el precio y mi pedido no supera $5.000.000 | veo 3 % de descuento, redondeado al peso: $12.500 → $12.125 | TC-01, TC-02 |
| CA-02 | soy tienda y el producto no está en promoción | consulto el precio y mi pedido no supera $5.000.000 | veo 0 % de descuento: $12.500 → $12.500 | TC-03 |
| CA-03 | el producto está en promoción | cualquier cliente consulta el precio | el descuento es 0 % y ese producto no suma para superar $5.000.000 | TC-04 |
| CA-04 | soy distribuidor mayorista, sin promociones, y mi pedido supera $5.000.000 antes de descuentos | reviso el total | recibo 8 % (3 % + 5 %): $6.000.000 → $5.520.000 | TC-08 |
| CA-05 | soy tienda, sin promociones, y mi pedido supera $5.000.000 | reviso el total | recibo 5 %: $6.000.000 → $5.700.000 | TC-09 |
| CA-06 | mi pedido es de exactamente $5.000.000 | reviso el total | no recibo el 5 % adicional, porque la regla dice «superiores a» | TC-07 |
| CA-07 | la consulta no trae un token válido | se pide un precio a la API | responde 401 y no entrega ningún dato | TC-05 |
| CA-08 | la cantidad es cero o negativa, o el cliente no existe o no tiene un tipo reconocido | se pide un precio a la API | responde un error claro, sin precio y sin descuento | TC-06 |

**Alcance:** el caso dice que el portal lo usan distribuidores y asesores comerciales, y la regla también nombra a las tiendas. CA-02 y CA-05 prueban el tipo de cliente «tienda», sea quien sea la persona que monte el pedido.

### Casos de prueba

| Caso | Dónde | Qué prueba | Resultado esperado |
|---|---|---|---|
| TC-01 | Portal | Mayorista, 120 unidades | 3 % · $12.125 por unidad · total $1.455.000 |
| TC-02 | API | La consulta del caso, con token | 200 · descuento 0.03 · precio final 12125 |
| TC-03 | API | Tienda, 120 unidades | 200 · descuento 0 · precio final 12500 |
| TC-04 | API | Producto en promoción | 200 · descuento 0 · precio final igual al precio base |
| TC-05 | API | Sin token | 401 · ningún dato |
| TC-06 | API | Cantidad 0, cantidad −1, cliente inexistente y cliente sin tipo reconocido | 400 (por confirmar con backend) · mensaje de error · ningún precio |
| TC-07 | Portal | Mayorista, 400 unidades: $5.000.000 exactos | 3 % · total $4.850.000 |
| TC-08 | Portal | Mayorista, 401 unidades: $5.012.500 | 8 % · total $4.611.500 |
| TC-09 | Portal | Tienda, 401 unidades: $5.012.500 | 5 % · total $4.761.875 |

### Supuestos por confirmar

La regla del negocio deja preguntas abiertas. Parto de un supuesto y **Laura lo confirma** (S1 a S7) antes de que la historia entre al sprint.

| # | Supuesto |
|---|---|
| S1 | Los $5.000.000 se miden antes del 3 % |
| S2 | El 3 % y el 5 % se suman |
| S3 | La tienda también recibe el 5 % |
| S4 | Lo que está en promoción no cuenta para llegar a $5.000.000 |
| S5 | El precio se redondea al peso |
| S6 | Un cliente sin tipo reconocido recibe error, nunca un descuento por defecto |
| S7 | El 5 % se aplica al total del pedido |
| S8 | El cliente 4587 es distribuidor mayorista; se verifica en Odoo |

**Lo que falta cubrir:** cuando Laura confirme S4, S5 y S7, se agregan un pedido mixto ($4.000.000 + $2.000.000 en promoción → $5.880.000), un precio que obligue a redondear y un pedido con varios productos.

## Resultado en Postman

Contra un **servicio simulado**, porque no tengo acceso al sistema real:

| Versión | Casos que pasan | Comprobaciones que pasan |
|---|---|---|
| Con el error del piloto (30 %) | 5 de 9 | 30 de 39 |
| Corregida (3 %) | 9 de 9 | 39 de 39 |

El TC-02 respondía 200, pero con el precio mal: $8.750 en vez de $12.125. Por eso no basta con que el servicio responda; hay que comprobar el resultado. [Ver el paso a paso](postman/README.md).
