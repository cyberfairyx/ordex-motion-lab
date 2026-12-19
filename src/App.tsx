import { Link, Route, Routes } from 'react-router-dom'
import IndexPage from './pages/IndexPage'
import TokensPage from './pages/TokensPage'
import ExperimentPlaceholder from './pages/ExperimentPlaceholder'
import BrainDumpExplorations from './experiments/brain-dump/BrainDumpExplorations'
import BrainDumpV1 from './experiments/brain-dump-v1/BrainDumpV1'

export default function App() {
  return (
    <div className="lab">
      <header className="lab-header">
        <Link to="/" className="lab-wordmark">Ordex Motion Lab</Link>
        <nav className="lab-nav">
          <Link to="/">Experiments</Link>
          <Link to="/tokens">Tokens</Link>
        </nav>
      </header>
      <main className="lab-main">
        <Routes>
          <Route path="/" element={<IndexPage />} />
          <Route path="/tokens" element={<TokensPage />} />
          <Route path="/experiments/brain-dump" element={<BrainDumpExplorations />} />
          <Route path="/experiments/brain-dump/v1" element={<BrainDumpV1 />} />
          <Route path="/experiments/:slug" element={<ExperimentPlaceholder />} />
        </Routes>
      </main>
    </div>
  )
}
