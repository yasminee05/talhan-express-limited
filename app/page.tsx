export default function Home() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-5">
          <a href="/" className="text-xl font-bold">
            Talhan Express Limited
          </a>

          <nav className="flex flex-wrap gap-6 text-sm font-medium">
            <a href="/">Home</a>
            <a href="#services">Services</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-slate-900 px-6 py-32 text-white">
          <div className="mx-auto max-w-7xl">
            <h1 className="max-w-3xl text-5xl font-bold leading-tight md:text-7xl">
              Freight transportation made simple.
            </h1>

            <p className="mt-6 max-w-lg text-lg text-slate-300">
              Transportation and logistics for your business.
            </p>

            <a
              href="#contact"
              className="mt-8 inline-block bg-orange-600 px-7 py-4 font-semibold hover:bg-orange-700"
            >
              Request a Quote
            </a>
          </div>
        </section>

        <section id="services" className="mx-auto max-w-7xl px-6 py-20">
          <h2 className="text-3xl font-bold">Our Services</h2>
        </section>

        <section id="contact" className="bg-slate-100 px-6 py-20">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-3xl font-bold">Contact Us</h2>
          </div>
        </section>
      </main>

      <footer className="border-t px-6 py-6 text-center text-sm text-slate-500">
        Talhan Express Limited
      </footer>
    </div>
  );
}