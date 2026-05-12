'use client'

import Head from 'next/head'

export default function Page() {
  return (
    <>
      <Head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Semester Selection | RMIT Internship Portal</title>

        <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>

        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />

        <script
          dangerouslySetInnerHTML={{
            __html: `
              tailwind.config = {
                darkMode: "class",
                theme: {
                  extend: {
                    colors: {
                      "tertiary-container": "#0075bf",
                      "on-primary": "#ffffff",
                      "outline-variant": "#e8bcb7",
                      "on-error": "#ffffff",
                      "surface-container-high": "#e7e8e9",
                      "primary-fixed": "#ffdad6",
                      "outline": "#936e6a",
                      "on-secondary": "#ffffff",
                      "background": "#f8f9fa",
                      "surface": "#f8f9fa",
                      "on-background": "#191c1d",
                      "primary-fixed-dim": "#ffb4ab",
                      "tertiary-fixed": "#d0e4ff",
                      "on-secondary-fixed-variant": "#3a3f87",
                      "secondary-container": "#a8adfd",
                      "primary": "#E1101E",
                      "on-secondary-fixed": "#0a0e5b",
                      "on-secondary-container": "#393e86",
                      "tertiary-fixed-dim": "#9ccaff",
                      "surface-variant": "#e1e3e4",
                      "surface-dim": "#d9dadb",
                      "surface-container": "#edeeef",
                      "secondary-fixed-dim": "#bfc2ff",
                      "secondary": "#5257a1",
                      "on-surface-variant": "#5e3f3c",
                      "inverse-on-surface": "#f0f1f2",
                      "error": "#ba1a1a",
                      "on-primary-fixed": "#410002",
                      "surface-container-lowest": "#ffffff",
                      "on-primary-fixed-variant": "#93000d",
                      "on-tertiary-fixed": "#001d35",
                      "surface-bright": "#f8f9fa",
                      "on-tertiary-fixed-variant": "#00497b",
                      "primary-container": "#e1101e",
                      "inverse-surface": "#2e3132",
                      "surface-container-highest": "#e1e3e4",
                      "tertiary": "#005c97",
                      "surface-tint": "#c00014",
                      "on-tertiary-container": "#f3f7ff",
                      "on-error-container": "#93000a",
                      "secondary-fixed": "#e0e0ff",
                      "on-primary-container": "#fff4f3",
                      "on-surface": "#191c1d",
                      "on-tertiary": "#ffffff",
                      "error-container": "#ffdad6",
                      "surface-container-low": "#f3f4f5",
                      "inverse-primary": "#ffb4ab"
                    }
                  }
                }
              }
            `,
          }}
        />
      </Head>

      <body className="bg-background text-on-surface font-body">
        {/* TopNavBar */}
        <nav className="border-surface-container fixed top-0 z-50 flex w-full items-center justify-between border-b bg-white/80 px-6 py-3 shadow-sm backdrop-blur-md">
          <div className="flex items-center gap-8">
            <span className="text-xl font-bold tracking-tight text-slate-900">
              RMIT Internship Portal
            </span>

            <div className="hidden items-center gap-6 md:flex">
              <a className="hover:text-primary text-slate-600" href="#">
                Dashboard
              </a>
              <a className="hover:text-primary text-slate-600" href="#">
                Applications
              </a>
              <a className="text-primary border-primary border-b-2" href="#">
                Semesters
              </a>
              <a className="hover:text-primary text-slate-600" href="#">
                Documents
              </a>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="material-symbols-outlined text-slate-600">notifications</button>
            <button className="material-symbols-outlined text-slate-600">help_outline</button>
            <img
              alt="Student profile avatar"
              className="border-surface-container-high h-8 w-8 rounded-full border object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAWWQKCkLjeaPcRZDqaZrAfpoU71pgXr3mBHYFpHcj0xZiiam0F9uVv003-ToIetH1A2u3uhrAL6T5k4aYrE2OTKItAsrQUWXktEib4sGopFhuGIkL8uc7eAWFG5LzezaBOehyRQbQ3Vx5pbHCNwVbQrcm3WBX3iWAoNxnsdI06jQBlYuN-mv6ZAWPymqdjrFXK6qjq0b2emRGmD98vO1jQvNTb_EPZtxuPaK7RxTn1-UGe9kdHLuH5yQeP3iqRhEvb_ChjYFoHqg7Q"
            />
          </div>
        </nav>

        {/* SideNav */}
        <aside className="border-surface-container fixed top-0 left-0 flex hidden h-screen w-64 flex-col border-r bg-white pt-16 md:flex">
          <div className="px-8 py-8">
            <span className="text-primary text-lg font-black">Student Hub</span>
            <p className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
              Academic Year 2025
            </p>
          </div>

          <nav className="flex-1 space-y-1">
            <a className="flex gap-3 px-8 py-3 text-slate-600" href="#">
              Dashboard
            </a>
            <a className="flex gap-3 px-8 py-3 text-slate-600" href="#">
              Applications
            </a>
            <a className="bg-primary/5 text-primary ml-4 flex gap-3 rounded-l-full px-4 py-3 font-bold">
              Semesters
            </a>
            <a className="flex gap-3 px-8 py-3 text-slate-600" href="#">
              Documents
            </a>
          </nav>

          <div className="border-surface-container border-t p-6">
            <button className="w-full text-slate-500">Sign Out</button>
          </div>
        </aside>

        {/* Main */}
        <main className="bg-background min-h-screen px-6 pt-24 pb-12 md:ml-64">
          <div className="mx-auto max-w-6xl">
            <header className="mb-12">
              <div className="bg-surface-container-high mb-4 inline-block px-3 py-1 text-[10px] font-bold uppercase">
                Eligibility Confirmed
              </div>

              <h1 className="mb-4 text-4xl font-extrabold">Select Your Semester</h1>

              <p className="text-on-surface-variant text-lg">
                Your profile has been verified. Please select semester.
              </p>
            </header>

            {/* Cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="border-primary rounded-xl border-2 bg-white p-8">
                <h3 className="text-2xl font-bold">Semester 1 2026</h3>
                <p className="mt-2 text-sm">INTE2710</p>
              </div>

              <div className="border-surface-container rounded-xl border bg-white p-8">
                <h3 className="text-2xl font-bold">Semester 2 2026</h3>
                <p className="mt-2 text-sm">INTE2710</p>
              </div>
            </div>
          </div>
        </main>

        {/* Mobile Nav */}
        <div className="fixed bottom-0 left-0 flex w-full justify-around border-t bg-white py-3 md:hidden">
          <button>Dash</button>
          <button>Apply</button>
          <button className="text-primary font-bold">Sem</button>
          <button>Docs</button>
        </div>
      </body>
    </>
  )
}
