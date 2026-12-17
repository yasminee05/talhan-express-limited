import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-neutral-950">
      <header className="border-b border-neutral-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-4">
          <a href="/">
            <Image
              src="/images/logo.png"
              alt="Talhan Express Limited"
              width={132}
              height={105}
              className="h-20 w-auto object-contain"
            />
          </a>

          <nav className="flex flex-wrap items-center gap-6 text-sm font-semibold">
            <a href="/" className="hover:text-red-700">
              Home
            </a>
            <a href="#services" className="hover:text-red-700">
              Services
            </a>
            <a href="#fleet" className="hover:text-red-700">
              Our Fleet
            </a>
            <a href="#contact" className="hover:text-red-700">
              Contact
            </a>
          </nav>

          <a
            href="#contact"
            className="bg-red-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-800"
          >
            Request a Quote
          </a>
        </div>
      </header>

      <main>
        <section className="bg-neutral-950 text-white">
          <div className="mx-auto max-w-7xl px-6 py-16">
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-red-500">
              Talhan Express Limited
            </p>

            <h1 className="text-5xl font-bold uppercase tracking-tight md:text-7xl">
              We Deliver Results.
            </h1>

            <p className="mt-5 max-w-xl text-lg text-neutral-300">
              Freight transportation and logistics.
            </p>
          </div>

          <Image
            src="/images/fleet.png"
            alt="Talhan Express truck fleet"
            width={1320}
            height={597}
            className="h-[280px] w-full object-cover object-[center_75%] md:h-[440px]"
          />
        </section>

        <section
          id="services"
          className="mx-auto max-w-7xl px-6 py-20"
        >
          <h2 className="text-3xl font-bold">
            Our Services
          </h2>
        </section>

        <section
          id="fleet"
          className="bg-neutral-100 px-6 py-20"
        >
          <div className="mx-auto max-w-7xl">
            <h2 className="text-3xl font-bold">
              Our Fleet
            </h2>
          </div>
        </section>

        <section
          id="contact"
          className="mx-auto max-w-7xl px-6 py-20"
        >
          <h2 className="text-3xl font-bold">
            Contact Us
          </h2>
        </section>
      </main>

      <footer className="bg-neutral-950 px-6 py-8 text-center text-sm text-white">
        Talhan Express Limited
      </footer>
    </div>
  );
}