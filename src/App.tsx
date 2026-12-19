import { Link, Route, Routes } from 'react-router-dom'
import IndexPage from './pages/IndexPage'
import TokensPage from './pages/TokensPage'
import ExperimentPlaceholder from './pages/ExperimentPlaceholder'
import BrainDumpExplorations from './experiments/brain-dump/BrainDumpExplorations'
import BrainDumpV1 from './experiments/brain-dump-v1/BrainDumpV1'
import NavIconsProposal from './pages/NavIconsProposal'
import SkyProposal from './pages/SkyProposal'
import BrainDumpCaseStudy from './pages/BrainDumpCaseStudy'
import DisableGroupCaseStudy from './pages/DisableGroupCaseStudy'
import ScribeCaseStudy from './pages/ScribeCaseStudy'

export default function App() {
  return (
    <div className="lab">
      <header className="lab-header">
        <Link to="/" className="lab-wordmark">Motion Lab</Link>
        <nav className="lab-nav">
          <Link to="/">Work</Link>
          <Link to="/tokens">Ordex tokens</Link>
        </nav>
      </header>
      <main className="lab-main">
        <Routes>
          <Route path="/" element={<IndexPage />} />
          <Route path="/tokens" element={<TokensPage />} />
          <Route path="/work/brain-dump" element={<BrainDumpCaseStudy />} />
          <Route path="/work/disable-group" element={<DisableGroupCaseStudy />} />
          <Route path="/work/ai-scribe" element={<ScribeCaseStudy />} />
          <Route path="/experiments/brain-dump" element={<BrainDumpExplorations />} />
          <Route path="/experiments/brain-dump/v1" element={<BrainDumpV1 />} />
          <Route path="/proposals/nav-icons" element={<NavIconsProposal />} />
          <Route path="/proposals/sky" element={<SkyProposal />} />
          <Route path="/experiments/:slug" element={<ExperimentPlaceholder />} />
        </Routes>
      </main>
    </div>
  )
}
