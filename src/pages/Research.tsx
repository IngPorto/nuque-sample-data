import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Footer } from '../components/Layout'
import { useLang } from '../i18n'

/**
 * La investigación detrás de Nuque (ver docs/adr/0002): problema, método, resultados de la tesis de 2019
 * y trazabilidad entre lo que encontró la evaluación y lo que cambia esta versión.
 */
export default function Research() {
  const { L } = useLang()
  useEffect(() => { document.title = `${L('Investigación', 'Research')} · Nuque` }, [L])

  const trace: [string, string][] = [
    [L('Defecto: varias personas pulsaron el cuerpo de la tarjeta del servicio y no pasó nada.', 'Defect: several people clicked the body of the service card and nothing happened.'),
      L('Toda la tarjeta abre el servicio; las acciones van en un menú aparte.', 'The whole card opens the service; actions live in a separate menu.')],
    [L('Defecto: salieron del editor esperando que se guardara solo.', 'Defect: people left the editor expecting it to save on its own.'),
      L('Autoguardado a los 2 s, indicador «Guardado / Cambios sin guardar», guardado al salir y aviso si se cierra la pestaña con cambios. Ctrl+S se mantiene.', 'Autosave after 2 s, a "Saved / Unsaved changes" indicator, saving on leave and a warning if the tab closes with changes. Ctrl+S is kept.')],
    [L('Defecto: no encontraron la rama «sino» del bloque «si».', 'Defect: people did not find the "else" branch of the "if" block.'),
      L('El cajón ofrece el «si / sino» ya armado, además del «si» simple.', 'The toolbox offers "if / else" ready-made, besides the plain "if".')],
    [L('Defecto: usaron el botón «atrás» del navegador y no funcionaba.', 'Defect: people used the browser "back" button and it did not work.'),
      L('Cada vista tiene su propia dirección: atrás y adelante funcionan, y se puede compartir un enlace a cualquier pantalla.', 'Each view has its own address: back and forward work, and any screen can be linked.')],
    [L('Pedido: acceso rápido a los bloques más usados.', 'Request: quick access to the most-used blocks.'),
      L('Categoría «Frecuentes», armada con los bloques que cada persona usa más.', '"Frequent" category, built from the blocks each person uses most.')],
    [L('Pedido: más guías, tutoriales y cursos (y en trabajo futuro: «tutoriales guiados con retos»).', 'Request: more guides, tutorials and courses (and in future work: "guided tutorials with challenges").'),
      L('Ruta de ocho retos con comprobación automática, pistas en tres niveles y solución de referencia.', 'An eight-challenge path with automatic checks, hints in three levels and a reference solution.')],
    [L('Pedido: más contraste entre los colores de las categorías.', 'Request: more contrast between category colours.'),
      L('Nueve colores de categoría con tonos distintos y texto blanco a 4,5:1 o más.', 'Nine category colours with distinct hues and white text at 4.5:1 or more.')],
    [L('Pedido: que la herramienta recomiende buenas prácticas.', 'Request: that the tool recommend good practices.'),
      L('Pestaña «Consejos»: servicio sin respuesta, huecos vacíos, datos sin validar, código de estado después de responder.', '"Advice" tab: service without a response, empty slots, unvalidated data, status code after responding.')],
    [L('Heurística: el sistema no tenía centro de ayuda ni forma de entender los errores.', 'Heuristic: the system had no help centre or way to understand errors.'),
      L('Errores en lenguaje llano con el bloque donde ocurrieron, consola, ayuda por bloque y JavaScript visible.', 'Plain-language errors pointing at the block where they happened, a console, per-block help and visible JavaScript.')],
    [L('Trabajo futuro: un depurador.', 'Future work: a debugger.'),
      L('Primer paso: el editor registra el último bloque ejecutado y lo señala si falla; «mostrar en consola» deja ver valores.', 'First step: the editor records the last block executed and points at it on failure; "log to console" shows values.')],
    [L('Limitación: sin autenticación; guardar inyectaba JavaScript en el servidor.', 'Limitation: no authentication; saving injected JavaScript into the server.'),
      L('Sesión anónima o con Google, reglas de Firestore por dueño y ejecución en un Worker aislado del navegador, sin red.', 'Anonymous or Google session, owner-based Firestore rules, and execution in an isolated browser Worker with no network.')],
    [L('Restricción R02: sin conexiones a bases de datos, para que no viajen credenciales.', 'Constraint R02: no database connections, so no credentials travel.'),
      L('Se mantiene: los servicios no se conectan a nada. Los datos llegan en la petición.', 'Kept: services connect to nothing. Data comes in the request.')],
  ]

  return (
    <>
      <div className="page page-narrow">
        <p className="eyebrow">{L('Investigación', 'Research')}</p>
        <h1>{L('Herramienta de programación visual para crear servicios web', 'A visual programming tool for building web services')}</h1>
        <p className="muted" style={{ marginTop: 10 }}>{L('Proyecto de grado de la Maestría en Ingeniería de Software. Autor: David Portocarrero Caicedo. Directora: Simena Dinas, Ph. D. Santiago de Cali, junio de 2019.',
          'Graduation project for the Master in Software Engineering. Author: David Portocarrero Caicedo. Advisor: Simena Dinas, Ph.D. Santiago de Cali, June 2019.')}</p>

        <nav className="toc" aria-label={L('En esta página', 'On this page')} style={{ marginTop: 24 }}>
          <strong>{L('En esta página', 'On this page')}</strong>
          <ol>
            <li><a href="#problema">{L('El problema', 'The problem')}</a></li>
            <li><a href="#metodo">{L('Método', 'Method')}</a></li>
            <li><a href="#resultados">{L('Resultados', 'Results')}</a></li>
            <li><a href="#trazabilidad">{L('Qué cambia esta versión', 'What this version changes')}</a></li>
            <li><a href="#pedagogia">{L('Base pedagógica', 'Teaching approach')}</a></li>
            <li><a href="#replicar">{L('Cómo replicar el estudio', 'How to replicate the study')}</a></li>
          </ol>
        </nav>

        <div className="prose" style={{ marginTop: 8 }}>
          <h2 id="problema">{L('El problema', 'The problem')}</h2>
          <p>{L('Los servicios web y las API son la forma en que hoy se conectan las aplicaciones. Pero construir uno exige una curva de aprendizaje (servidores, HTTP, formatos, despliegue) que para alguien que empieza puede no justificarse frente al tamaño de su proyecto.',
            'Web services and APIs are how applications connect today. But building one demands a learning curve (servers, HTTP, formats, deployment) that, for a beginner, may not be worth it for the size of their project.')}</p>
          <blockquote>{L('«Es una ironía que la democratización del conocimiento que nos da Internet aún esté limitada por las habilidades cognitivas individuales.»', '"It is ironic that the democratisation of knowledge the Internet gives us is still limited by individual cognitive skills."')}</blockquote>
          <p>{L('La propuesta: un entorno completamente gráfico, basado en Blockly, donde una persona con conocimientos de lógica de algoritmos pueda programar la lógica de un servicio web sin importar qué lenguaje domine ni cuánta experiencia web tenga. El nombre, Nuque, mezcla «nube» y «bloque».',
            'The proposal: a fully graphical environment, based on Blockly, where someone who knows algorithmic logic can program the logic of a web service regardless of which language they know or how much web experience they have. The name, Nuque, blends the Spanish words for "cloud" and "block".')}</p>
          <p>{L('Se revisaron Alice, Scratch, App Inventor y Blockly. App Inventor permite crear clientes de servicios, no servicios; Blockly era la única opción adaptable, porque es un editor y no una aplicación final.',
            'Alice, Scratch, App Inventor and Blockly were reviewed. App Inventor lets you build service clients, not services; Blockly was the only adaptable option, because it is an editor and not a finished application.')}</p>

          <h2 id="metodo">{L('Método', 'Method')}</h2>
          <ul>
            <li>{L('RUP para el proceso de ingeniería, combinado con Design Thinking para el diseño centrado en las personas.', 'RUP for the engineering process, combined with Design Thinking for human-centred design.')}</li>
            <li>{L('Cuatro entrevistas de unos 16 minutos (23 preguntas), con una tarea cronometrada en Blockly.', 'Four interviews of about 16 minutes (23 questions), with a timed task in Blockly.')}</li>
            <li>{L('Una encuesta enviada a 120 personas, con 43 respuestas.', 'A survey sent to 120 people, with 43 answers.')}</li>
            <li>{L('18 requisitos funcionales y 10 no funcionales, priorizados con 5 desarrolladores.', '18 functional and 10 non-functional requirements, prioritised with 5 developers.')}</li>
            <li>{L('Una prueba de usabilidad (CP02) con 5 participantes, cada uno con un facilitador: crear un proyecto y un servicio que lea el parámetro «genero» y responda según su valor.', 'A usability test (CP02) with 5 participants, each with a facilitator: create a project and a service that reads the "genero" parameter and responds based on its value.')}</li>
            <li>{L('Una evaluación con las 10 heurísticas de Nielsen.', 'An evaluation against Nielsen\'s 10 heuristics.')}</li>
          </ul>

          <h2 id="resultados">{L('Resultados', 'Results')}</h2>
          <p>{L('Los cinco participantes completaron la tarea, sin defectos funcionales. El tiempo medio fue de unos 17 minutos; el más rápido, 12 min 21 s, fue un desarrollador con más de 15 años de experiencia. Un participante lo describió como «programar con la documentación en el mismo ambiente».',
            'All five participants completed the task, with no functional defects. The average time was about 17 minutes; the fastest, 12 min 21 s, was a developer with more than 15 years of experience. One participant described it as "programming with the documentation in the same environment".')}</p>
          <p>{L('La prueba encontró defectos de uso y pedidos concretos, y la tesis dejó como trabajo futuro tutoriales con retos, un depurador, una biblioteca de componentes y la seguridad del servidor. La siguiente tabla los recoge uno por uno.',
            'The test found usability defects and concrete requests, and the thesis left as future work tutorials with challenges, a debugger, a component library and server security. The next table covers them one by one.')}</p>

          <h2 id="trazabilidad">{L('Qué cambia esta versión', 'What this version changes')}</h2>
        </div>
        <div className="table-wrap" style={{ marginTop: 14 }}>
          <table className="grid trace">
            <caption className="sr-only">{L('Hallazgos de la tesis y respuesta de esta versión', 'Thesis findings and this version\'s response')}</caption>
            <thead><tr><th scope="col">{L('Hallazgo en 2019', 'Finding in 2019')}</th><th scope="col">{L('En esta versión', 'In this version')}</th></tr></thead>
            <tbody>{trace.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
          </table>
        </div>

        <div className="prose">
          <h2 id="pedagogia">{L('Base pedagógica', 'Teaching approach')}</h2>
          <p>{L('La tesis cita el trabajo de Ko, Myers y Aung sobre seis barreras de aprendizaje en sistemas de programación para usuarios finales. Esta versión diseña una ayuda concreta para cada una:',
            'The thesis cites Ko, Myers and Aung\'s work on six learning barriers in end-user programming systems. This version designs a concrete aid for each one:')}</p>
          <ul>
            <li><strong>{L('Diseño', 'Design')}</strong> {L('(«no sé qué debe hacer»): cada reto da el objetivo en una frase y el concepto web que enseña.', '("I don\'t know what it should do"): each challenge gives the goal in one sentence and the web concept it teaches.')}</li>
            <li><strong>{L('Selección', 'Selection')}</strong> {L('(«no sé qué bloque usar»): cajón reducido por reto, «Web» primero y «Frecuentes»; la primera pista dice qué bloque buscar.', '("I don\'t know which block to use"): a reduced toolbox per challenge, "Web" first and "Frequent"; the first hint says which block to look for.')}</li>
            <li><strong>{L('Coordinación', 'Coordination')}</strong> {L('(«no sé cómo combinarlos»): huecos con tipo, el «si / sino» armado y una segunda pista sobre cómo encajarlos.', '("I don\'t know how to combine them"): typed slots, the ready-made "if / else" and a second hint on how to fit them together.')}</li>
            <li><strong>{L('Uso', 'Use')}</strong> {L('(«no sé usar la herramienta»): ayuda en cada bloque, textos en lenguaje llano y atajos visibles.', '("I don\'t know how to use the tool"): help on every block, plain-language text and visible shortcuts.')}</li>
            <li><strong>{L('Comprensión', 'Understanding')}</strong> {L('(«no entiendo qué pasó»): simulador con respuesta y código de estado, JavaScript al lado y el bloque donde falló.', '("I don\'t understand what happened"): a simulator with the response and status code, JavaScript beside it, and the block where it failed.')}</li>
            <li><strong>{L('Información', 'Information')}</strong> {L('(«no sé cómo comprobar lo que creo»): «mostrar en consola» y pruebas que dicen qué esperaban y qué obtuvieron.', '("I don\'t know how to check what I think"): "log to console" and tests that say what they expected and what they got.')}</li>
          </ul>
          <p>{L('También cita a Weintrop sobre el paso de bloques a texto. Por eso el JavaScript generado está siempre a la vista: los bloques escriben el cuerpo de un manejador de Express, el mismo que se escribiría a mano.',
            'It also cites Weintrop on the move from blocks to text. That is why the generated JavaScript is always visible: the blocks write the body of an Express handler, the same one you would write by hand.')}</p>
          <p className="muted">{L('Estas ayudas son hipótesis de diseño: esta versión todavía no se ha evaluado con personas.', 'These aids are design hypotheses: this version has not been evaluated with people yet.')}</p>

          <h2 id="replicar">{L('Cómo replicar el estudio', 'How to replicate the study')}</h2>
          <p>{L('El tercer reto es la tarea CP02 de la tesis. Con el modo docente se puede repetir la prueba con un grupo: el tiempo solo corre mientras el reto está visible, y se registran comprobaciones, fallos y pistas. El CSV exportado permite comparar con los resultados de 2019.',
            'The third challenge is the thesis CP02 task. With teacher mode the test can be repeated with a group: time only runs while the challenge is visible, and checks, failures and hints are recorded. The exported CSV allows comparison with the 2019 results.')}</p>
          <p><Link to="/docente">{L('Crear un grupo', 'Create a group')}</Link> · <Link to="/aprender/genero">{L('Probar la tarea CP02', 'Try the CP02 task')}</Link> · <Link to="/acerca">{L('Acerca de esta versión', 'About this version')}</Link></p>
        </div>
      </div>
      <Footer />
    </>
  )
}
