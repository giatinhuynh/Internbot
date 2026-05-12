'use client'

import Head from 'next/head'

export default function Page() {
  return (
    <>
      <Head>
        <title>Semester Selection | RMIT Internship Portal</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-slate-50 to-slate-100 font-sans text-slate-900">
        {/* Top Nav */}
        <header className="fixed top-0 z-50 w-full border-b border-slate-200 bg-white/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
            {/* Left */}
            <div className="flex min-w-0 items-center gap-10">
              <h1 className="text-lg font-bold tracking-tight whitespace-nowrap">
                RMIT Internship Portal
              </h1>

              <nav className="hidden gap-6 text-sm md:flex">
                {['Dashboard', 'Applications', 'Semesters', 'Documents'].map((item) => (
                  <a
                    key={item}
                    href="#"
                    className={`whitespace-nowrap transition hover:text-red-600 ${
                      item === 'Semesters'
                        ? 'border-b-2 border-red-600 pb-1 font-semibold text-red-600'
                        : 'text-slate-600'
                    }`}
                  >
                    {item}
                  </a>
                ))}
              </nav>
            </div>

            {/* Right */}
            <div className="flex flex-shrink-0 items-center gap-3">
              <button className="rounded-full p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
                🔔
              </button>

              <button className="rounded-full p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
                ❓
              </button>

              <img
                className="h-9 w-9 rounded-full object-cover ring-2 ring-slate-200 transition hover:ring-red-300"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAWWQKCkLjeaPcRZDqaZrAfpoU71pgXr3mBHYFpHcj0xZiiam0F9uVv003-ToIetH1A2u3uhrAL6T5k4aYrE2OTKItAsrQUWXktEib4sGopFhuGIkL8uc7eAWFG5LzezaBOehyRQbQ3Vx5pbHCNwVbQrcm3WBX3iWAoNxnsdI06jQBlYuN-mv6ZAWPymqdjrFXK6qjq0b2emRGmD98vO1jQvNTb_EPZtxuPaK7RxTn1-UGe9kdHLuH5yQeP3iqRhEvb_ChjYFoHqg7Q"
                alt="Profile"
              />
            </div>
          </div>
        </header>

        {/* Sidebar */}
        <aside className="fixed top-0 left-0 hidden h-full w-64 overflow-y-auto border-r border-slate-200 bg-white/80 pt-20 backdrop-blur md:block">
          <div className="px-6 pb-6">
            <p className="text-sm font-bold text-red-600">Student Hub</p>
            <p className="text-xs text-slate-500">Academic Year 2025</p>
          </div>

          <nav className="space-y-1 px-3 text-sm">
            {['Dashboard', 'Applications', 'Semesters', 'Documents'].map((item) => (
              <a
                key={item}
                href="#"
                className={`block rounded-xl px-3 py-2 transition ${
                  item === 'Semesters'
                    ? 'bg-red-50 font-semibold text-red-600'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="absolute bottom-0 w-full border-t border-slate-200 p-4">
            <button className="w-full rounded-xl py-2 text-sm text-slate-600 hover:bg-slate-100">
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="px-6 pt-28 pb-32 md:pl-64">
          <div className="mx-auto w-full max-w-5xl">
            {/* Header */}
            <div className="mb-10">
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                Eligibility Confirmed
              </span>

              <h2 className="mt-4 text-4xl font-bold tracking-tight">Select Your Semester</h2>

              <p className="mt-2 max-w-xl text-slate-600">
                Choose the semester you would like to apply for internship.
              </p>
            </div>

            {/* Cards */}
            <div className="grid gap-6 md:grid-cols-2">
              <button className="group rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-red-200 hover:shadow-lg">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold group-hover:text-red-600">
                      Semester 1 2026
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">INTE2710</p>
                  </div>

                  <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-600">
                    Open
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-600">
                  Apply for internship placements starting Semester 1.
                </p>
              </button>

              <button className="group rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold group-hover:text-red-600">
                      Semester 2 2026
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">INTE2710</p>
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    Upcoming
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-600">
                  Applications will open closer to the semester date.
                </p>
              </button>
            </div>
          </div>
        </main>

        {/* Mobile Nav */}
        <nav className="fixed bottom-0 left-0 flex w-full justify-around border-t border-slate-200 bg-white/90 py-3 text-xs backdrop-blur md:hidden">
          {['Dash', 'Apply', 'Sem', 'Docs'].map((item) => (
            <button
              key={item}
              className={`rounded-lg px-3 py-1 ${
                item === 'Sem' ? 'bg-red-50 font-semibold text-red-600' : 'text-slate-600'
              }`}
            >
              {item}
            </button>
          ))}
        </nav>
      </div>
    </>
  )
}
