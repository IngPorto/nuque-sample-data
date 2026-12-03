import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Footer } from '../components/Layout'
import { ResponseView, Simulator } from '../components/Response'
import { EmptyState, Notice, Spinner } from '../components/ui'
import { watchPublished } from '../data/db'
import type { Published as PublishedDoc } from '../data/types'
import { runService } from '../runtime/sandbox'
import type { SimRequest, SimResponse } from '../runtime/execute'
import { relativeTime, useLang } from '../i18n'
import { useAuth } from '../firebase/auth'

/**
 * Página pública de un servicio (ver docs/adr/0004). Ejecuta la versión publicada en un Worker aislado,
 * en el navegador de quien la abre. Con parámetros en la URL (GET) se ejecuta al cargar.
 */
export default function Published() {
  const { sid = '' } = useParams()
  const [search] = useSearchParams()
  const { L, lang } = useLang()
  const { user } = useAuth()
  const [doc, setDoc] = useState<PublishedDoc | null | undefined>(undefined)
  const [res, setRes] = useState<SimResponse | null>(null)
  const [busy, setBusy] = useState(false)
  const autoRan = useRef(false)
  const initialQuery = Object.fromEntries(search.entries())

  useEffect(() => watchPublished(sid, d => { setDoc(d); if (!d) setRes(null) }), [sid])
  useEffect(() => { if (doc) document.title = `${doc.name} · Nuque` }, [doc])

  const run = async (req: SimRequest) => {
    if (!doc) return
    setBusy(true)
    try { setRes(await runService(doc.code, req)) } finally { setBusy(false) }
  }
  useEffect(() => {
    if (doc && doc.method === 'GET' && !autoRan.current) { autoRan.current = true; void run({ method: 'GET', query: initialQuery }) }
    // solo al cargar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc])

  if (doc === undefined) return <div className="loading-page"><Spinner label={L('Cargando el servicio…', 'Loading the service…')} /></div>
  if (doc === null) return (
    <><div className="page page-narrow"><EmptyState as="h1" title={L('Este servicio no está publicado', 'This service is not published')} action={<Link className="btn btn-primary" to="/">{L('Conocer Nuque', 'Discover Nuque')}</Link>}>
      {L('Puede que su autor haya retirado la publicación o que el enlace esté incompleto.', 'Its author may have unpublished it, or the link may be incomplete.')}
    </EmptyState></div><Footer /></>
  )

  return (
    <>
      <div className="page page-narrow">
        <p className="eyebrow">{L('Servicio publicado con Nuque', 'Service published with Nuque')}</p>
        <div className="row" style={{ gap: 10 }}><h1>{doc.name}</h1><span className={`method method-${doc.method}`}>{doc.method}</span></div>
        {doc.description && <p className="muted" style={{ marginTop: 8 }}>{doc.description}</p>}
        <p className="small muted" style={{ marginTop: 6 }}>{L('Publicado', 'Published')} {relativeTime(doc.publishedAt, lang)}{user?.uid === doc.owner && <> · <Link to="/proyectos">{L('Editar en Nuque', 'Edit in Nuque')}</Link></>}</p>

        <div className="split" style={{ marginTop: 24, alignItems: 'start' }}>
          <section className="card" aria-labelledby="req-title">
            <h2 id="req-title" style={{ fontSize: '1rem', marginBottom: 12 }}>{L('Petición', 'Request')}</h2>
            <Simulator method={doc.method} inputs={{ query: doc.method === 'GET' ? doc.params : [], body: doc.method === 'POST' ? doc.params : [] }} path={`/s/${sid}`} busy={busy} onRun={req => { void run(req) }} initialQuery={initialQuery} shortcut={false} />
          </section>
          <section aria-labelledby="res-title">
            <h2 id="res-title" style={{ fontSize: '1rem', marginBottom: 12 }}>{L('Respuesta', 'Response')}</h2>
            {res ? <ResponseView res={res} visitor /> : <p className="muted small">{busy ? L('Ejecutando…', 'Running…') : L('Completa la petición y pulsa «Probar».', 'Fill in the request and press "Run".')}</p>}
          </section>
        </div>

        <div style={{ marginTop: 24 }} />
        <Notice tone="info" title={L('Cómo funciona esta página', 'How this page works')}>
          <p>{L('El servicio se ejecuta aquí mismo, en tu navegador, aislado del resto de la página: no puede leer tus datos ni conectarse a internet. No es una API que otro programa pueda llamar, porque esta versión de Nuque usa solo el plan gratuito de Firebase.',
            'The service runs right here, in your browser, isolated from the rest of the page: it cannot read your data or connect to the internet. It is not an API another program can call, because this version of Nuque uses only the free Firebase plan.')} <Link to="/acerca#limites">{L('Más detalles', 'More details')}</Link></p>
        </Notice>
      </div>
      <Footer />
    </>
  )
}
