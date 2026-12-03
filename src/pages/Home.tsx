import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Footer } from '../components/Layout'
import { CATEGORY_COLOURS } from '../blocks/colours'
import { useLang } from '../i18n'

/** Figura de la portada: un servicio real (la tarea CP02 de la tesis) dibujado con HTML, sin imágenes. */
function HeroFigure() {
  const { L } = useLang()
  const web = CATEGORY_COLOURS.web, logic = CATEGORY_COLOURS.logic, text = CATEGORY_COLOURS.text
  const Slot = ({ children, bg }: { children: React.ReactNode; bg: string }) => <span className="mb-slot" style={{ background: bg }}>{children}</span>
  return (
    <figure className="hero-figure" aria-label={L('Ejemplo: un servicio que responde según el parámetro genero', 'Example: a service that responds based on the genero parameter')}>
      <div className="mini-blocks" aria-hidden="true">
        <div className="mb" style={{ background: logic }}>{L('si', 'if')} <Slot bg={web}>{L('parámetro genero', 'parameter genero')}</Slot> = <Slot bg={text}>"0"</Slot></div>
        <div className="mb mb-in" style={{ background: web }}>{L('responder con', 'respond with')} <Slot bg={text}>"{L('hombre', 'man')}"</Slot></div>
        <div className="mb" style={{ background: logic }}>{L('sino si', 'else if')} <Slot bg={web}>{L('parámetro genero', 'parameter genero')}</Slot> = <Slot bg={text}>"1"</Slot></div>
        <div className="mb mb-in" style={{ background: web }}>{L('responder con', 'respond with')} <Slot bg={text}>"{L('mujer', 'woman')}"</Slot></div>
        <div className="mb" style={{ background: logic }}>{L('sino', 'else')}</div>
        <div className="mb mb-in" style={{ background: web }}>{L('responder con', 'respond with')} <Slot bg={text}>"{L('valor inválido', 'invalid value')}"</Slot></div>
      </div>
      <div className="mini-response" aria-hidden="true">
        <div className="sim-url"><span className="method">GET</span> /s/genero?genero=1</div>
        <div className="response-head" style={{ borderRadius: 6, marginTop: 8 }}><span className="status status-2">200 OK</span><span className="muted">HTML</span></div>
        <pre className="mini-body">{L('mujer', 'woman')}</pre>
      </div>
      <figcaption className="small muted">{L('La tarea de la prueba de usabilidad de la tesis, armada con bloques y probada en el simulador.', 'The usability-test task from the thesis, built with blocks and tried in the simulator.')}</figcaption>
    </figure>
  )
}

export default function Home() {
  const { L } = useLang()
  useEffect(() => { document.title = L('Nuque · servicios web con bloques', 'Nuque · web services with blocks') }, [L])
  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div>
            <p className="eyebrow" style={{ color: '#0c1f24' }}>{L('Proyecto de grado · Maestría en Ingeniería de Software', 'Graduation project · Master in Software Engineering')}</p>
            <h1 style={{ marginTop: 10 }}>{L('Crea servicios web con bloques', 'Build web services with blocks')}</h1>
            <p className="hero-lead">{L('Arma la lógica de un servicio con piezas que encajan, pruébalo con peticiones y publícalo con un enlace. Pensado para quien ya sabe lógica y nunca ha hecho un backend.',
              'Put together the logic of a service with pieces that fit, try it with requests and publish it with a link. Made for people who already know logic and have never built a backend.')}</p>
            <div className="hero-cta">
              <Link className="btn btn-primary" to="/aprender/hola-mundo">{L('Empezar el primer reto', 'Start the first challenge')}</Link>
              <Link className="btn btn-secondary" to="/proyectos">{L('Abrir el editor', 'Open the editor')}</Link>
            </div>
            <p className="hero-note">{L('Sin registro: tu trabajo se guarda como invitado y puedes vincular Google cuando quieras.', 'No sign-up: your work is saved as a guest and you can link Google whenever you want.')}</p>
          </div>
          <HeroFigure />
        </div>
      </section>

      <section className="section" aria-labelledby="how-title">
        <div className="section-head">
          <h2 id="how-title">{L('Entrada, proceso y salida', 'Input, process and output')}</h2>
          <p>{L('Así describe la tesis cada servicio: lo que llega en la petición, la lógica que lo procesa y la respuesta que devuelve.', 'That is how the thesis describes every service: what comes in the request, the logic that processes it and the response it returns.')}</p>
        </div>
        <ol className="steps">
          <li><span className="step-tag" style={{ background: CATEGORY_COLOURS.web }}>1</span><h3>{L('Arma', 'Build')}</h3><p>{L('Bloques de «Web» para leer la petición y responder, junto a lógica, texto, números y objetos. Al lado ves el JavaScript que escriben, estilo Express.', '"Web" blocks to read the request and respond, next to logic, text, numbers and objects. Beside them you see the JavaScript they write, Express style.')}</p></li>
          <li><span className="step-tag" style={{ background: CATEGORY_COLOURS.logic }}>2</span><h3>{L('Prueba', 'Run')}</h3><p>{L('Un simulador envía la petición y muestra la respuesta, el código de estado y la consola. Si algo falla, te lleva al bloque.', 'A simulator sends the request and shows the response, the status code and the console. If something fails, it takes you to the block.')}</p></li>
          <li><span className="step-tag" style={{ background: CATEGORY_COLOURS.loops }}>3</span><h3>{L('Publica', 'Publish')}</h3><p>{L('Un enlace que cualquiera abre y prueba, sin cuenta. Sigues editando sin afectar lo publicado hasta que vuelvas a publicar.', 'A link anyone can open and try, no account needed. You keep editing without affecting what is published until you publish again.')}</p></li>
        </ol>
      </section>

      <section className="band-panel">
        <div className="section split">
          <div className="card stack">
            <p className="eyebrow">{L('Si ya sabes lógica', 'If you already know logic')}</p>
            <h2>{L('Ocho retos, uno por concepto', 'Eight challenges, one per concept')}</h2>
            <p className="muted">{L('Parámetros, decisiones, datos que no van en la URL, JSON, códigos de estado y redirecciones. Cada reto se comprueba solo, explica qué esperaba y qué obtuvo, y da pistas en tres niveles.',
              'Parameters, decisions, data that does not go in the URL, JSON, status codes and redirects. Each challenge checks itself, explains what it expected and what it got, and gives hints in three levels.')}</p>
            <Link className="btn btn-secondary" to="/aprender" style={{ alignSelf: 'flex-start' }}>{L('Ver la ruta', 'See the path')}</Link>
          </div>
          <div className="card stack">
            <p className="eyebrow">{L('Si enseñas', 'If you teach')}</p>
            <h2>{L('Grupos con código y progreso en vivo', 'Groups with a code and live progress')}</h2>
            <p className="muted">{L('Creas un grupo, eliges los retos y compartes un código. Ves por estudiante el estado, el tiempo, las comprobaciones y las pistas, y lo exportas a CSV.',
              'You create a group, choose the challenges and share a code. You see each student\'s status, time, checks and hints, and export it to CSV.')}</p>
            <Link className="btn btn-secondary" to="/docente" style={{ alignSelf: 'flex-start' }}>{L('Crear un grupo', 'Create a group')}</Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="research-title">
        <div className="section-head">
          <p className="eyebrow">{L('Investigación', 'Research')}</p>
          <h2 id="research-title">{L('De una tesis de 2019 a esta versión', 'From a 2019 thesis to this version')}</h2>
          <p>{L('El prototipo original se evaluó con entrevistas, una encuesta y una prueba de usabilidad. Esta versión responde a lo que encontró esa evaluación.', 'The original prototype was evaluated with interviews, a survey and a usability test. This version responds to what that evaluation found.')}</p>
        </div>
        <div className="figures">
          <div className="figure"><strong>43</strong><span>{L('respuestas a la encuesta inicial', 'answers to the initial survey')}</span></div>
          <div className="figure"><strong>18</strong><span>{L('requisitos funcionales definidos', 'functional requirements defined')}</span></div>
          <div className="figure"><strong>5</strong><span>{L('participantes en la prueba de usabilidad', 'usability test participants')}</span></div>
          <div className="figure"><strong>~17 min</strong><span>{L('tiempo medio de la tarea, que todos completaron', 'average task time; everyone completed it')}</span></div>
        </div>
        <p style={{ marginTop: 20 }}><Link to="/investigacion">{L('Leer la investigación y qué cambió', 'Read the research and what changed')}</Link></p>
      </section>
      <Footer />
    </>
  )
}
