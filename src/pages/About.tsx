import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Footer } from '../components/Layout'
import { EmptyState } from '../components/ui'
import { useLang } from '../i18n'

export default function About() {
  const { L } = useLang()
  const { hash } = useLocation()
  useEffect(() => { document.title = `${L('Acerca de esta versión', 'About this version')} · Nuque` }, [L])
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [hash])
  return (
    <>
      <div className="page page-narrow">
        <p className="eyebrow">{L('Acerca de esta versión', 'About this version')}</p>
        <h1>{L('Nuque, reconstruido sobre Firebase', 'Nuque, rebuilt on Firebase')}</h1>
        <div className="prose" style={{ marginTop: 16 }}>
          <p>{L('El prototipo de 2019 tenía un tablero en Next.js y un servidor en Express que guardaba y ejecutaba el código de cada servicio. Esta versión conserva la idea, el lenguaje de bloques y la identidad, y cambia la arquitectura para funcionar solo con capacidades gratuitas de Firebase.',
            'The 2019 prototype had a Next.js dashboard and an Express server that stored and ran each service\'s code. This version keeps the idea, the block language and the identity, and changes the architecture to work only with free Firebase capabilities.')}</p>

          <h2 id="limites">{L('Qué puede y qué no puede hacer', 'What it can and cannot do')}</h2>
          <ul>
            <li>{L('Los servicios se ejecutan en el navegador, dentro de un Web Worker aislado: sin acceso a internet, a tus datos ni a la página, y con un límite de 1,5 segundos.', 'Services run in the browser, inside an isolated Web Worker: no access to the internet, your data or the page, and a 1.5-second limit.')}</li>
            <li>{L('El enlace de un servicio publicado abre una página que lo ejecuta y muestra la respuesta. No es una API que otro programa pueda llamar con curl o fetch: eso exigiría ejecutar código en un servidor (Cloud Functions), que no está en el plan gratuito.',
              'A published service link opens a page that runs it and shows the response. It is not an API another program can call with curl or fetch: that would require running code on a server (Cloud Functions), which is not in the free plan.')}</li>
            <li>{L('Como en la tesis (restricción R02), los servicios no se conectan a bases de datos: trabajan con lo que llega en la petición.', 'As in the thesis (constraint R02), services do not connect to databases: they work with what comes in the request.')}</li>
            <li>{L('Hay límites diarios de lectura y escritura del plan gratuito. Si se alcanzan, guardar puede fallar hasta el día siguiente; el editor lo avisa.', 'There are daily read and write limits on the free plan. If they are reached, saving may fail until the next day; the editor will tell you.')}</li>
          </ul>

          <h2 id="privacidad">{L('Tus datos', 'Your data')}</h2>
          <ul>
            <li>{L('Puedes usar Nuque como invitado: se crea una sesión anónima en este navegador. Si borras los datos del navegador, se pierde el acceso a ese trabajo; vincula Google para conservarlo.', 'You can use Nuque as a guest: an anonymous session is created in this browser. If you clear the browser data, you lose access to that work; link Google to keep it.')}</li>
            <li>{L('Se guardan tus proyectos, servicios y progreso en los retos. Lo publicado lo puede leer cualquiera con el enlace.', 'Your projects, services and challenge progress are stored. What you publish can be read by anyone with the link.')}</li>
            <li>{L('Si te unes a un grupo, tu docente ve el nombre que elijas y tu progreso en los retos (estado, tiempo, comprobaciones y pistas). No ve tu correo ni tus proyectos.', 'If you join a group, your teacher sees the name you choose and your challenge progress (status, time, checks and hints). They do not see your email or your projects.')}</li>
            <li>{L('Desde «Tu cuenta» puedes borrar todos tus datos.', 'From "Your account" you can delete all your data.')}</li>
          </ul>

          <h2>{L('Créditos y licencias', 'Credits and licenses')}</h2>
          <ul>
            <li>{L('Idea, tesis y prototipo: David Portocarrero Caicedo, con la dirección de Simena Dinas, Ph. D.', 'Idea, thesis and prototype: David Portocarrero Caicedo, advised by Simena Dinas, Ph.D.')}</li>
            <li>{L('Código original:', 'Original code:')} <a href="https://github.com/IngPorto/nuque-dashboard">nuque-dashboard</a> · <a href="https://github.com/IngPorto/nuque-backend">nuque-backend</a>.</li>
            <li>{L('Blockly (Google, Apache 2.0), Roboto (SIL Open Font License 1.1), React y Firebase.', 'Blockly (Google, Apache 2.0), Roboto (SIL Open Font License 1.1), React and Firebase.')}</li>
          </ul>
          <p><Link to="/investigacion">{L('Leer la investigación', 'Read the research')}</Link></p>
        </div>
      </div>
      <Footer />
    </>
  )
}

export function NotFound() {
  const { L } = useLang()
  useEffect(() => { document.title = `${L('Página no encontrada', 'Page not found')} · Nuque` }, [L])
  return (
    <>
      <div className="page">
        <EmptyState as="h1" title={L('Esta página no existe', 'This page does not exist')} action={<><Link className="btn btn-primary" to="/">{L('Ir al inicio', 'Go home')}</Link><Link className="btn btn-secondary" to="/aprender">{L('Ver los retos', 'See the challenges')}</Link></>}>
          {L('Puede que el enlace esté incompleto. Un servicio respondería con código 404.', 'The link may be incomplete. A service would respond with status 404.')}
        </EmptyState>
      </div>
      <Footer />
    </>
  )
}
