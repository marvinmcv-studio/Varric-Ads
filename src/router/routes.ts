/** Site map — single source of truth for routes, nav and per-page meta. */
export interface RouteMeta { path: string; title: string; description: string; nav?: string }

export const routes: RouteMeta[] = [
  { path: "/", title: "Varric Ads — Agencia de ventas con Meta Ads y TikTok Ads", description: "No somos una agencia decoradora: somos una agencia de ventas. Meta Ads y TikTok Ads para negocios en Bolivia y Paraguay. Más de US$600K generados para clientes." },
  { path: "/servicios", nav: "Servicios", title: "Servicios — Varric Ads", description: "Los 4 pilares del crecimiento: oferta, creatividad, distribución con Meta Ads y TikTok Ads, y optimización con datos." },
  { path: "/metodo", nav: "Método", title: "El método: Regla 1‑3 — Varric Ads", description: "Por cada dólar que invertís, tenés que recuperar 3. Cómo validamos, medimos y escalamos campañas." },
  { path: "/casos", nav: "Casos", title: "Casos reales — Varric Ads", description: "LIONS, Diego Avilés, Cecilia Ortiz, DINAT y The Groove Temple: resultados reales con Meta Ads." },
  { path: "/akira", nav: "Akira IA", title: "Akira — Recepcionista con IA 24/7 — Varric Ads", description: "Akira responde cada mensaje en segundos, califica y agenda. Tus anuncios traen leads a las 11 de la noche: Akira los atiende." },
  { path: "/nosotros", nav: "Nosotros", title: "Nosotros — Varric Ads", description: "Estrategia, sistemas, resultados. El equipo detrás de Varric Ads." },
  { path: "/contacto", nav: "Contacto", title: "Contacto — Varric Ads", description: "Agendá tu auditoría gratuita de 30 minutos o escribinos." },
  { path: "/privacidad", title: "Política de privacidad — Varric Ads", description: "Qué datos recopilamos, para qué los usamos y cómo pedir que los borremos." },
  { path: "/auditoria", title: "Calculadora gratis de la Regla 1‑3 — Varric Ads", description: "Descubrí en 30 segundos cuánto está perdiendo tu publicidad cada mes." },
];

export const caseRoute = (slug: string) => `/casos/${slug}`;
export const navRoutes = routes.filter((r) => r.nav);
