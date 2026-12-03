import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import Home from './pages/Home'
import Research from './pages/Research'
import About, { NotFound } from './pages/About'

// Firestore y Blockly se cargan al entrar a una vista que los usa: la portada y la investigación quedan livianas.
const Learn = lazy(() => import('./pages/Learn'))
const Projects = lazy(() => import('./pages/Projects'))
const Published = lazy(() => import('./pages/Published'))
const ServiceEditor = lazy(() => import('./pages/ServiceEditor'))
const ChallengePage = lazy(() => import('./pages/ChallengePage'))
const TeacherHome = lazy(() => import('./pages/Teacher').then(m => ({ default: m.TeacherHome })))
const TeacherGroup = lazy(() => import('./pages/Teacher').then(m => ({ default: m.TeacherGroup })))
const JoinGroup = lazy(() => import('./pages/Teacher').then(m => ({ default: m.JoinGroup })))

export default function App() {
  return (
    <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="aprender" element={<Learn />} />
          <Route path="aprender/:cid" element={<ChallengePage />} />
          <Route path="proyectos" element={<Projects />} />
          <Route path="proyectos/:pid" element={<Projects />} />
          <Route path="proyectos/:pid/servicios/:sid" element={<ServiceEditor />} />
          <Route path="s/:sid" element={<Published />} />
          <Route path="docente" element={<TeacherHome />} />
          <Route path="docente/:gid" element={<TeacherGroup />} />
          <Route path="unirse/:code" element={<JoinGroup />} />
          <Route path="investigacion" element={<Research />} />
          <Route path="acerca" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
    </Routes>
  )
}
