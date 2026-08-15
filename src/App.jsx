import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import SearchArena from './pages/SearchArena.jsx'
import SpaceWall from './pages/SpaceWall.jsx'
import NonlinearFrontier from './pages/NonlinearFrontier.jsx'
import SyllabusBenchmarks from './pages/SyllabusBenchmarks.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/arena" replace />} />
        <Route path="arena" element={<SearchArena />} />
        <Route path="space-wall" element={<SpaceWall />} />
        <Route path="frontier" element={<NonlinearFrontier />} />
        <Route path="benchmarks" element={<SyllabusBenchmarks />} />
        <Route path="*" element={<Navigate to="/arena" replace />} />
      </Route>
    </Routes>
  )
}

export default App
