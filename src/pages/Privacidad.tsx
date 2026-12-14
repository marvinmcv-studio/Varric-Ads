/** Privacy policy — plain-language, truthful to what the site actually collects (see worker/schema.sql). */
import type { ReactNode } from "react";
import { Link } from "../router/Router";
import { ExternalLink } from "../components/layout/ui";
import { brand } from "../features/lead-funnel/funnel.config";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-8">
      <h2 className="h3 text-bone">{title}</h2>
      <div className="mt-4 space-y-4 text-[1.02rem] leading-relaxed text-mute [&_strong]:text-bone [&_li]:pl-1">{children}</div>
    </section>
  );
}

export default function Privacidad() {
  return (
    <article className="bg-ink px-[clamp(1.25rem,5vw,4rem)] pb-28 pt-36 md:pt-44">
      <div className="container-x max-w-[72ch]">
        <h1 className="h1 text-[clamp(2.8rem,7vw,6rem)]">Política de privacidad</h1>
        <p className="lead mt-6">Pedimos pocos datos y los usamos para una sola cosa: responderte sobre tu publicidad. Acá está todo, sin letra chica.</p>
        <p className="mt-3 font-mono text-xs text-mute">Última actualización: diciembre de 2026</p>

        <div className="mt-14 space-y-12">
          <Block title="Qué datos recopilamos">
            <p>Cuando completás la calculadora, el formulario de auditoría o le dejás tus datos a Akira, guardamos:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li><strong>Datos de contacto:</strong> nombre, número de WhatsApp y, si lo das, correo y nombre de tu negocio.</li>
              <li><strong>Respuestas del diagnóstico:</strong> inversión mensual, resultados aproximados, presupuesto y plazos que indiques.</li>
              <li><strong>Conversación con Akira:</strong> los mensajes de esa charla, si dejás tus datos en ella.</li>
              <li><strong>Datos técnicos mínimos:</strong> el navegador que usás, parámetros de campaña (UTM) del enlace por el que llegaste y una huella cifrada de tu IP. Nunca guardamos la IP en texto plano: la usamos solo para frenar spam y abusos.</li>
            </ul>
          </Block>

          <Block title="Para qué los usamos">
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Contactarte por WhatsApp, Instagram o correo para enviarte tu diagnóstico o coordinar la auditoría.</li>
              <li>Preparar esa auditoría con el contexto que nos diste.</li>
              <li>Proteger el sitio contra envíos automáticos y abusos.</li>
            </ul>
            <p>No vendemos ni alquilamos tus datos. No te sumamos a listas de correo masivas.</p>
          </Block>

          <Block title="Akira, nuestra asistente con IA">
            <p>Akira es un asistente automático. Sus respuestas se generan con un modelo de inteligencia artificial que corre en la infraestructura de Cloudflare. No escribas en el chat información sensible (contraseñas, datos bancarios o de salud).</p>
          </Block>

          <Block title="Dónde se guardan y quién los procesa">
            <p>El sitio y su base de datos funcionan sobre <strong>Cloudflare</strong>, que actúa como proveedor de infraestructura. Solo el equipo de Varric Ads tiene acceso a los datos de contacto.</p>
            <p>Conservamos tus datos mientras sean útiles para la relación comercial. Podés pedir que los borremos en cualquier momento.</p>
          </Block>

          <Block title="Cookies y medición">
            <p>Usamos almacenamiento local del navegador para recordar cosas simples (por ejemplo, que ya viste un aviso). Podemos usar herramientas de medición de visitas y de rendimiento de anuncios para saber qué campañas funcionan.</p>
          </Block>

          <Block title="Tus derechos">
            <p>Podés pedirnos ver, corregir o borrar tus datos. Escribinos por <ExternalLink href={brand.instagramDM} className="text-gold underline underline-offset-4 hover:text-gold-hi">mensaje directo en Instagram</ExternalLink> y lo resolvemos.</p>
          </Block>
        </div>

        <Link to="/" className="btn btn-ghost mt-16">Volver al inicio</Link>
      </div>
    </article>
  );
}
