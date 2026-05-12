'use client'

export default function Page() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-red-50 text-zinc-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/20 bg-white/70 backdrop-blur-2xl">
        <div className="flex h-16 items-center justify-between px-8">
          <div className="flex items-center gap-10">
            <div>
              <h1 className="text-xl font-black tracking-tight text-red-700">Internbot</h1>
            </div>

            <nav className="hidden items-center gap-6 md:flex">
              <a
                href="#"
                className="text-sm font-medium text-zinc-500 transition hover:text-zinc-900"
              >
                Dashboard
              </a>

              <a href="#" className="text-sm font-semibold text-red-700">
                Internships
              </a>

              <a
                href="#"
                className="text-sm font-medium text-zinc-500 transition hover:text-zinc-900"
              >
                Messages
              </a>

              <a
                href="#"
                className="text-sm font-medium text-zinc-500 transition hover:text-zinc-900"
              >
                Resources
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <button className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50">
              Student
            </button>

            <div className="flex items-center gap-2">
              <button className="rounded-xl p-2 transition hover:bg-zinc-100">
                <span className="material-symbols-outlined text-zinc-600">notifications</span>
              </button>

              <button className="rounded-xl p-2 transition hover:bg-zinc-100">
                <span className="material-symbols-outlined text-zinc-600">settings</span>
              </button>
            </div>

            <img
              src="https://i.pravatar.cc/100"
              alt="Profile"
              className="h-10 w-10 rounded-2xl object-cover shadow-md"
            />
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="fixed top-16 left-0 h-[calc(100vh-64px)] w-60 border-r border-zinc-200/60 bg-white/70 p-6 backdrop-blur-xl">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-700 text-lg font-bold text-white shadow-lg shadow-red-700/20">
              I
            </div>

            <div>
              <h2 className="font-bold text-zinc-900">Internbot</h2>

              <p className="text-xs text-zinc-500">Academic Portal</p>
            </div>
          </div>

          <nav className="space-y-2">
            <a
              href="#"
              className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100"
            >
              <span className="material-symbols-outlined">dashboard</span>
              Overview
            </a>

            <a
              href="#"
              className="flex items-center gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 shadow-sm"
            >
              <span className="material-symbols-outlined">description</span>
              Applications
            </a>

            <a
              href="#"
              className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100"
            >
              <span className="material-symbols-outlined">star</span>
              Shortlist
            </a>

            <a
              href="#"
              className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100"
            >
              <span className="material-symbols-outlined">auto_awesome</span>
              AI Advisor
            </a>

            <a
              href="#"
              className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100"
            >
              <span className="material-symbols-outlined">settings</span>
              Settings
            </a>
          </nav>

          <div className="absolute right-6 bottom-6 left-6 space-y-2 border-t border-zinc-200 pt-6">
            <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm text-zinc-600 transition hover:bg-zinc-100">
              <span className="material-symbols-outlined">help</span>
              Help Center
            </button>

            <button className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm text-zinc-600 transition hover:bg-zinc-100">
              <span className="material-symbols-outlined">logout</span>
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="ml-60 flex-1 px-8 py-10 lg:px-14">
          <div className="mx-auto max-w-7xl">
            {/* Header */}
            <div className="mb-12">
              <div className="mb-4 flex items-center gap-2 text-sm text-zinc-500">
                <span>Internships</span>
                <span>/</span>
                <span className="font-medium text-red-700">Self-Sourced Submission</span>
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-zinc-900">
                Submit Self-Sourced Internship
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600">
                Submit your externally sourced internship for academic approval and AI-powered
                suitability analysis.
              </p>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left */}
              <div className="space-y-8 lg:col-span-8">
                {/* Company Details */}
                <section className="rounded-3xl border border-zinc-200/60 bg-white/80 p-8 shadow-[0_4px_30px_rgba(0,0,0,0.04)] backdrop-blur-xl">
                  <div className="mb-8 flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-700">
                      1
                    </div>

                    <div>
                      <h2 className="text-lg font-semibold">Company Details</h2>

                      <p className="text-sm text-zinc-500">Basic employer information</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-zinc-700">
                        Employer Name
                      </label>

                      <input
                        type="text"
                        placeholder="e.g. Canva"
                        className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm transition outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-700">
                        Job Title
                      </label>

                      <input
                        type="text"
                        placeholder="Frontend Engineer Intern"
                        className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm transition outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-700">
                        Company Website
                      </label>

                      <input
                        type="url"
                        placeholder="https://company.com"
                        className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm transition outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                      />
                    </div>
                  </div>
                </section>

                {/* Position Description */}
                <section className="rounded-3xl border border-zinc-200/60 bg-white/80 p-8 shadow-[0_4px_30px_rgba(0,0,0,0.04)] backdrop-blur-xl">
                  <div className="mb-8 flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-700">
                      2
                    </div>

                    <div>
                      <h2 className="text-lg font-semibold">Position Description</h2>

                      <p className="text-sm text-zinc-500">Responsibilities & technologies</p>
                    </div>
                  </div>

                  <textarea
                    rows={7}
                    placeholder="Describe your internship responsibilities, technologies, expected projects, and learning outcomes..."
                    className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-4 text-sm transition outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                  />
                </section>

                {/* Work Details */}
                <section className="rounded-3xl border border-zinc-200/60 bg-white/80 p-8 shadow-[0_4px_30px_rgba(0,0,0,0.04)] backdrop-blur-xl">
                  <div className="mb-8 flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-700">
                      3
                    </div>

                    <div>
                      <h2 className="text-lg font-semibold">Work Details</h2>

                      <p className="text-sm text-zinc-500">Internship setup & location</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                    <div>
                      <label className="mb-4 block text-sm font-medium text-zinc-700">
                        Work Mode
                      </label>

                      <div className="grid grid-cols-3 gap-3">
                        {['Onsite', 'Hybrid', 'Remote'].map((mode, index) => (
                          <button
                            key={mode}
                            className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                              index === 1
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-4 block text-sm font-medium text-zinc-700">
                        Location
                      </label>

                      <input
                        type="text"
                        placeholder="Melbourne, VIC"
                        className="w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm transition outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                      />
                    </div>
                  </div>
                </section>
              </div>

              {/* Right Column */}
              <div className="space-y-8 lg:col-span-4">
                {/* AI Advisor */}
                <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-red-600 to-red-700 p-[1px] shadow-2xl shadow-red-700/10">
                  <div className="rounded-[22px] bg-white p-6">
                    <div className="mb-6 flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100">
                        <span className="material-symbols-outlined text-red-700">auto_awesome</span>
                      </div>

                      <div>
                        <h3 className="font-semibold text-zinc-900">AI Suitability Check</h3>

                        <p className="text-sm text-zinc-500">Powered by Internbot AI</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
                      <p className="text-sm leading-6 text-zinc-700">
                        AI analysis evaluates curriculum alignment, technical relevance, and
                        internship quality.
                      </p>
                    </div>

                    <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-red-700 px-5 py-4 text-sm font-semibold text-white transition hover:scale-[1.02]">
                      <span className="material-symbols-outlined">bolt</span>
                      Run AI Review
                    </button>
                  </div>
                </div>

                {/* Eligibility */}
                <section className="rounded-3xl border border-zinc-200/60 bg-white/80 p-6 shadow-[0_4px_30px_rgba(0,0,0,0.04)] backdrop-blur-xl">
                  <h2 className="mb-6 text-lg font-semibold">Eligibility Checklist</h2>

                  <div className="space-y-4">
                    {[
                      '180 Credit Points Completed',
                      'SE Fundamentals Passed',
                      'Programming Studio 2',
                      'Algorithms & Complexity',
                    ].map((item) => (
                      <label
                        key={item}
                        className="flex cursor-pointer items-start gap-3 rounded-2xl border border-zinc-200 p-4 transition hover:border-red-200 hover:bg-red-50/40"
                      >
                        <input
                          type="checkbox"
                          className="mt-1 h-5 w-5 rounded border-zinc-300 text-red-700 focus:ring-red-500"
                        />

                        <span className="text-sm text-zinc-700">{item}</span>
                      </label>
                    ))}
                  </div>
                </section>

                {/* Buttons */}
                <div className="space-y-4">
                  <button className="w-full rounded-2xl bg-red-700 py-4 text-sm font-semibold text-white shadow-lg shadow-red-700/20 transition hover:-translate-y-0.5 hover:bg-red-800">
                    Submit for Review
                  </button>

                  <button className="w-full rounded-2xl border border-zinc-300 bg-white py-4 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50">
                    Save Draft
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <footer className="mt-16 flex flex-col items-center justify-between gap-6 border-t border-zinc-200 pt-8 md:flex-row">
              <div className="flex items-center gap-4">
                <img
                  src="https://i.pravatar.cc/80"
                  alt="Coordinator"
                  className="h-12 w-12 rounded-2xl object-cover"
                />

                <div>
                  <p className="text-sm font-semibold text-zinc-900">Need academic guidance?</p>

                  <p className="text-sm text-zinc-500">Contact Dr. Aris Roberts — Placement Lead</p>
                </div>
              </div>

              <div className="flex items-center gap-6 text-xs text-zinc-400">
                <span>Policy v4.2</span>
                <span>RMIT University 2026</span>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  )
}
