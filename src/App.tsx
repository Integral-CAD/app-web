import { Route, Routes } from 'react-router-dom'
import DashboardPage from './pages/Dashboard'
import LoginPage from './pages/Login'
import SignupPage from './pages/Signup'
import AgencyPage from './pages/Agency'
import JobPage from './pages/Job'
import MembersPage from './pages/Members'
import AllJobsPage from './pages/AllJobs'

function App() {
  return (
    <>
      <Routes>
        <Route index element={<DashboardPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route path="/agencies/:agencyId" element={<AgencyPage />} />
        <Route path="/agencies/:agencyId/members" element={<MembersPage />} />

        <Route path="/agencies/:agencyId/jobs" element={<AllJobsPage />} />
        <Route path="/agencies/:agencyId/jobs/:jobId" element={<JobPage />} />
      </Routes>
    </>
  )
}

export default App
