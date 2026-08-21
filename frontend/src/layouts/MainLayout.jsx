import { Outlet } from 'react-router-dom'

import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import MobileNav from '../components/MobileNav'

function MainLayout() {
  return (
    <div className="min-h-screen bg-slate-50">

      {/* ================================= */}
      {/* Desktop Sidebar */}
      {/* ================================= */}

      <Sidebar />


      {/* ================================= */}
      {/* Main Area */}
      {/* ================================= */}

      <div className="min-h-screen lg:pl-64">

        {/* Topbar */}
        <Topbar />


        {/* Page Content */}

        <main className="min-w-0 px-4 py-5 pb-24 sm:px-6 sm:py-6 sm:pb-24 lg:px-8 lg:py-8 lg:pb-8">

          <Outlet />

        </main>

      </div>


      {/* ================================= */}
      {/* Mobile Navigation */}
      {/* ================================= */}

      <MobileNav />

    </div>
  )
}

export default MainLayout