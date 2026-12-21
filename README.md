# Stock Panel

Panel web para gestionar el stock y los pedidos de un comercio. Es el frontend de [Stock API](https://github.com/lujan55/stock-api).

**Demo:** https://stock-panel-lujan-moyano.vercel.app — entrá con un clic como **Admin** o **Vendedor** (datos de prueba que se reinician).

> La API corre en el plan gratuito de Render: si estuvo inactiva, el primer ingreso tarda ~1 minuto mientras se despierta. La pantalla de login avisa el estado.

## Qué hace

- **Resumen:** ingresos, pedidos y ticket promedio de los últimos 30 días, gráfico de ventas por día, productos más vendidos y alertas de reposición.
- **Productos:** búsqueda y filtros en la URL, alta y edición (solo admin), ingresos y salidas de stock con motivo, e historial de movimientos de cada producto.
- **Pedidos:** alta con varios productos y total en vivo, filtros por estado y el flujo pendiente → pagado → enviado (o cancelado, que devuelve el stock).
- **Roles:** el vendedor opera el día a día; el admin además ve las métricas de ventas y administra el catálogo.

Si dos personas venden el último producto al mismo tiempo, la API rechaza el segundo pedido (`409`) y el formulario marca qué línea falló, sin perder lo que se cargó.

## Cómo está hecho

- **Next.js 16** (App Router) con Cache Components: cada página se prerenderiza como esqueleto estático y los datos llegan por streaming dentro de `<Suspense>`.
- **Server Actions** para todas las mutaciones, con `useActionState` para errores y estados de carga.
- **Sesión** en una cookie `httpOnly` con el JWT de la API; el navegador nunca ve el token. `proxy.ts` redirige al login sin sesión y un `401` de la API cierra la sesión.
- **Tailwind CSS 4**, gráfico en SVG propio (sin librerías de charts).
- **Vitest** para la lógica pura (parseo de montos en formato argentino, series del gráfico, transiciones de estado).

```
src/
  app/
    login/            login + estado de la API
    (panel)/          layout con sidebar; resumen, productos y pedidos
    actions.ts        Server Actions (login, productos, stock, pedidos)
  lib/
    api.ts            cliente HTTP de la API (solo servidor)
    session.ts        cookie de sesión y fetch autenticado
    format.ts         dinero, fechas y estados
  proxy.ts            protege las rutas del panel
```

## Correrlo localmente

```bash
npm install
npm run dev          # usa la API pública de Render
```

Para usar una API local ([stock-api](https://github.com/lujan55/stock-api) corre sin base de datos externa):

```bash
STOCK_API_URL=http://localhost:3000 npm run dev
```

```bash
npm test             # tests unitarios
npm run lint
npm run build
```

---

Hecho por [Lujan Moyano](https://portfolio-lujan-moyano.vercel.app).
