"use client";

/*
  Design adapted from Landed by HTML5 UP
  https://html5up.net/landed
  Creative Commons Attribution 3.0 license
*/

import Image from "next/image";
import { useRef, useState } from "react";
import QuoteForm from "./QuoteForm";

const navigation = [
  { name: "Home", href: "#home" },
  { name: "About Us", href: "#about" },
  { name: "Services", href: "#services" },
  { name: "Our Fleet", href: "#fleet" },
  { name: "Contact", href: "#contact" },
];

const fleetPhotos = [
  {
    src: "/images/truck-front.png",
    alt: "Talhan Express truck front view",
  },
  {
    src: "/images/truck-side.png",
    alt: "Talhan Express truck side view",
  },
  {
    src: "/images/trailers.png",
    alt: "Talhan Express trailers",
  },
  {
    src: "/images/fleet.png",
    alt: "Talhan Express fleet",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(0);

  const galleryRef = useRef<HTMLDialogElement>(null);

  function openGallery(index: number) {
    setSelectedPhoto(index);
    galleryRef.current?.showModal();
  }

  function closeGallery() {
    galleryRef.current?.close();
  }

  function nextPhoto() {
    setSelectedPhoto(
      (previous) => (previous + 1) % fleetPhotos.length
    );
  }

  function previousPhoto() {
    setSelectedPhoto(
      (previous) =>
        (previous - 1 + fleetPhotos.length) % fleetPhotos.length
    );
  }

  return (
    <div className="min-h-screen bg-[#12151b] text-white">

      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#12151b]/95 backdrop-blur-xl">

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">

          <a
            href="#home"
            onClick={() => setMenuOpen(false)}
            className="flex shrink-0 items-center gap-4"
          >

            <Image
              src="/images/logo-dark.png"
              alt="Talhan Express Limited"
              width={132}
              height={105}
              className="h-14 w-auto object-contain"
            />

            <span className="hidden text-sm font-semibold uppercase tracking-widest 2xl:block">
              Talhan Express
            </span>

          </a>

          <nav className="hidden items-center gap-6 whitespace-nowrap text-sm text-neutral-300 xl:flex">

            {navigation.map((item) => (

              <a
                key={item.name}
                href={item.href}
                className="transition-colors hover:text-white"
              >
                {item.name}
              </a>

            ))}

          </nav>

          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <details
              className="relative"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }
              }}
            >
              <summary className="flex cursor-pointer list-none items-center gap-2 whitespace-nowrap border border-white/20 px-4 py-3 text-sm font-semibold transition-colors hover:border-red-500 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-red-500 [&::-webkit-details-marker]:hidden">
                Driver Portal
                <span aria-hidden="true" className="text-xs">▾</span>
              </summary>
              <div className="absolute right-0 top-full z-50 mt-2 min-w-48 border border-white/15 bg-[#1b1f29] p-1 shadow-xl">
                <a
                  href="/driver/login"
                  className="block px-4 py-3 text-sm text-neutral-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:bg-white/10"
                >
                  Driver Sign In
                </a>
                <a
                  href="/driver/signup"
                  className="block px-4 py-3 text-sm text-neutral-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:bg-white/10"
                >
                  Driver Sign Up
                </a>
              </div>
            </details>

            <a
              href="/admin"
              className="whitespace-nowrap border border-white/20 px-4 py-3 text-sm font-semibold transition-colors hover:border-red-500 hover:text-red-300"
            >
              Admin Portal
            </a>

            <a
              href="#contact"
              className="whitespace-nowrap bg-red-700 px-5 py-3 text-sm font-semibold hover:bg-red-800"
            >
              Request a Quote
            </a>
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-11 w-11 cursor-pointer flex-col items-center justify-center gap-[5px] border border-white/20 xl:hidden"
          >

            <span
              className={`h-0.5 w-6 bg-white transition-transform ${
                menuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />

            <span
              className={`h-0.5 w-6 bg-white transition-opacity ${
                menuOpen ? "opacity-0" : "opacity-100"
              }`}
            />

            <span
              className={`h-0.5 w-6 bg-white transition-transform ${
                menuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />

          </button>

        </div>

        {/* MOBILE NAVIGATION */}
        <nav
          id="mobile-navigation"
          hidden={!menuOpen}
          className="border-t border-white/10 px-6 pb-6 xl:hidden"
        >

          {navigation.map((item) => (

            <a
              key={item.name}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block border-b border-white/10 py-4 text-sm text-neutral-200 hover:text-red-400"
            >
              {item.name}
            </a>

          ))}

          <div className="mt-5 border-t border-white/10 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Driver Portal
            </p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href="/driver/login"
                onClick={() => setMenuOpen(false)}
                className="border border-white/20 px-3 py-3 text-center text-sm font-semibold hover:border-red-500"
              >
                Sign In
              </a>
              <a
                href="/driver/signup"
                onClick={() => setMenuOpen(false)}
                className="border border-white/20 px-3 py-3 text-center text-sm font-semibold hover:border-red-500"
              >
                Sign Up
              </a>
            </div>
            <a
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="mt-3 block border border-white/20 px-3 py-3 text-center text-sm font-semibold hover:border-red-500"
            >
              Admin Portal
            </a>
          </div>

          <a
            href="#contact"
            onClick={() => setMenuOpen(false)}
            className="mt-5 block bg-red-700 px-6 py-4 text-center text-sm font-semibold"
          >
            Request a Quote
          </a>

        </nav>

      </header>

      <main>

        {/* HOMEPAGE HERO */}
        <section
          id="home"
          className="relative isolate flex scroll-mt-24 items-center overflow-hidden bg-[#12151b]"
          style={{ minHeight: "max(calc(100svh - 88px), 48vw)" }}
        >
          <Image
            src="/images/talhantruckmainpic.png"
            alt="Talhan Express truck hauling heavy equipment"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_20%] blur-[0.5px]"
          />

          {/* Full-bleed photograph with a soft shadow behind the foreground copy. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden lg:block"
            style={{
              background: "linear-gradient(90deg, rgba(11,13,17,0.88) 0%, rgba(11,13,17,0.76) 24%, rgba(11,13,17,0.46) 43%, rgba(11,13,17,0.12) 72%, rgba(11,13,17,0.08) 100%)",
            }}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-black/65 lg:hidden" />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-14 sm:px-10 lg:py-20">
            <div className="max-w-2xl text-center lg:text-left">

              <Image
                src="/images/logo-dark.png"
                alt="Talhan Express Limited logo"
                width={196}
                height={156}
                className="mx-auto mb-7 h-24 w-auto object-contain mix-blend-screen drop-shadow-lg sm:h-28 lg:mx-0 lg:h-32"
              />

              <h1 className="text-5xl font-bold uppercase leading-[0.96] tracking-tight text-white drop-shadow-lg sm:text-6xl xl:text-7xl">
                We Deliver
                <span className="mt-2 block text-red-500">Results.</span>
              </h1>

              <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-neutral-100 drop-shadow-md md:text-xl lg:mx-0">
                Asphalt, gravel, sand, and construction material hauling.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <a
                  href="#contact"
                  className="bg-red-700 px-7 py-4 text-center text-sm font-semibold text-white shadow-lg transition-colors hover:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  Request a Quote
                </a>

                <a
                  href="#fleet"
                  className="border border-white/60 bg-black/25 px-7 py-4 text-center text-sm font-semibold text-white transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  Explore Our Fleet
                </a>
              </div>

            </div>
          </div>

          <a
            href="#about"
            aria-label="Scroll to About Us"
            className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 px-4 py-1 text-2xl text-white transition-colors hover:text-red-400"
          >
            ↓
          </a>
        </section>

        {/* ABOUT US */}
        <section
          id="about"
          className="scroll-mt-24 border-t-4 border-red-700 bg-[#171b24] px-6 py-16 md:py-24"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">

            <div className="relative order-2 lg:order-1">
              <div className="relative aspect-[4/3] overflow-hidden border border-white/10 lg:aspect-[16/10]">
                <Image
                  src="/images/fleet.png"
                  alt="Talhan Express truck fleet"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-[center_75%]"
                />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/75 to-transparent" />
                <div className="absolute bottom-0 left-0 border-l-4 border-red-600 px-5 py-4">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white">
                    Talhan Express Limited
                  </p>
                </div>
              </div>
              <div aria-hidden="true" className="absolute -bottom-3 -right-3 h-20 w-20 border-b-4 border-r-4 border-red-700" />
            </div>

            <div className="order-1 lg:order-2">
              <p className="mb-5 flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.25em] text-red-400">
                <span aria-hidden="true" className="h-0.5 w-10 bg-red-600" />
                About Us
              </p>

              <h2 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl xl:text-6xl">
                Built to Haul.
                <span className="block text-red-500">Driven to Deliver.</span>
              </h2>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-300 md:text-lg">
                Talhan Express Limited specializes in transporting construction
                materials. We are committed to dependable hauling and meeting
                the transportation needs of construction and commercial projects.
              </p>

              <div className="mt-8 grid border border-white/15 bg-[#12151b] sm:grid-cols-2">
                <div className="border-b border-white/15 p-6 sm:border-b-0 sm:border-r">
                  <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.15em] text-red-400">
                    What We Haul
                  </h3>
                  <ul className="space-y-3 text-base font-medium text-white">
                    {["Asphalt", "Gravel", "Sand"].map((material) => (
                      <li key={material} className="flex items-center gap-3">
                        <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-red-500" />
                        {material}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6">
                  <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.15em] text-red-400">
                    Our Equipment
                  </h3>
                  <ul className="space-y-3 text-base font-medium text-white">
                    {["Tri-axle trucks", "End dumps", "Live-bottom trailers"].map((equipment) => (
                      <li key={equipment} className="flex items-center gap-3">
                        <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-red-500" />
                        {equipment}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <a
                href="#contact"
                className="mt-8 inline-flex items-center justify-center gap-4 bg-red-700 px-7 py-4 text-sm font-semibold transition-colors hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500"
              >
                Request a Quote
                <span aria-hidden="true">→</span>
              </a>
            </div>

          </div>
        </section>

        {/* FREIGHT TRANSPORTATION */}
        <section
          id="services"
          className="relative scroll-mt-24 overflow-hidden bg-[#12151b] lg:grid lg:grid-cols-[58%_42%]"
        >

          <div className="relative aspect-[16/10] w-full self-center overflow-hidden bg-[#12151b]">

            <Image
              src="/images/truck-side.png"
              alt="Talhan Express freight truck"
              fill
              sizes="(max-width: 1023px) 100vw, 58vw"
              className="object-contain object-center"
            />

          </div>

          <div className="relative flex min-w-0 flex-col justify-center border-t-4 border-red-700 bg-[#171b24] px-8 py-12 lg:border-l-4 lg:border-t-0 lg:px-8 xl:px-14">

            <p className="mb-5 text-xs uppercase tracking-[0.25em] text-red-400">
              Our Services
            </p>

            <h2 className="text-4xl font-light leading-tight md:text-5xl lg:text-4xl xl:text-5xl">
              Freight
              <span className="block font-semibold">
                Transportation
              </span>
            </h2>

            <div className="my-7 h-0.5 w-16 bg-red-600" />

            <p className="text-lg leading-relaxed text-neutral-300">
              Commercial freight transportation for businesses.
              Discuss your cargo, destination and shipping
              requirements with our team.
            </p>

            <a
              href="#contact"
              className="mt-8 self-start border border-white/30 px-7 py-4 text-sm font-semibold transition-colors hover:bg-white hover:text-black"
            >
              Discuss Your Shipment
            </a>

          </div>

        </section>

        {/* LOGISTICS */}
        <section className="relative overflow-hidden bg-[#12151b] lg:grid lg:grid-cols-[42%_58%]">

          <div className="relative aspect-[16/10] w-full self-center overflow-hidden bg-[#12151b] lg:order-2">

            <Image
              src="/images/trailers.png"
              alt="Freight trailers"
              fill
              sizes="(max-width: 1023px) 100vw, 58vw"
              className="object-contain object-center"
            />

          </div>

          <div className="relative flex min-w-0 flex-col justify-center border-t-4 border-red-700 bg-[#171b24] px-8 py-12 lg:order-1 lg:border-r-4 lg:border-t-0 lg:px-8 xl:px-14">

            <h2 className="text-4xl font-light leading-tight md:text-5xl lg:text-4xl xl:text-5xl">
              Logistics &
              <span className="block font-semibold">
                Coordination
              </span>
            </h2>

            <div className="my-7 h-0.5 w-16 bg-red-600" />

            <p className="text-lg leading-relaxed text-neutral-300">
              Transportation planning and freight coordination
              to help organize your shipments from origin
              to destination.
            </p>

            <a
              href="#contact"
              className="mt-8 self-start border border-white/30 px-7 py-4 text-sm font-semibold transition-colors hover:bg-white hover:text-black"
            >
              Request a Quote
            </a>

          </div>

        </section>

        {/* OUR FLEET */}
        <section
          id="fleet"
          className="scroll-mt-24 bg-[#12151b] px-6 py-20 md:py-28"
        >

          <div className="mx-auto max-w-7xl">

            <div className="text-center">

              <h2 className="text-4xl font-light tracking-tight md:text-5xl">
                Our Fleet
              </h2>

              <p className="mx-auto mt-5 max-w-2xl text-lg text-neutral-400">
                Explore the trucks and trailers behind
                Talhan Express Limited.
              </p>

              <div className="mx-auto mt-8 h-0.5 w-28 bg-red-600" />

            </div>

            <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">

              {fleetPhotos.map((photo, index) => (

                <button
                  type="button"
                  key={photo.src}
                  onClick={() => openGallery(index)}
                  aria-label={`View ${photo.alt}`}
                  className="group relative h-52 cursor-zoom-in overflow-hidden border border-white/10 bg-[#1b1f29] sm:h-72"
                >

                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-[center_70%] transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/30" />

                  <span className="absolute bottom-3 right-3 border border-white/20 bg-black/70 px-3 py-2 text-xs">
                    View Photo +
                  </span>

                </button>

              ))}

            </div>

          </div>

        </section>

        {/* INTERACTIVE PHOTO GALLERY */}
        <dialog
          ref={galleryRef}
          aria-label="Fleet photo gallery"
          className="fixed inset-0 m-auto max-h-[92vh] w-[94vw] max-w-6xl overflow-auto border border-white/10 bg-[#171b24] p-0 text-white backdrop:bg-black/90"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeGallery();
            }
          }}
        >

          <div className="flex items-center justify-between gap-4 p-5">

            <p className="text-sm">
              {fleetPhotos[selectedPhoto].alt}
            </p>

            <button
              type="button"
              onClick={closeGallery}
              aria-label="Close gallery"
              className="cursor-pointer px-4 py-2 text-2xl hover:bg-red-700"
            >
              ×
            </button>

          </div>

          <div className="relative h-[60vh]">

            <Image
              src={fleetPhotos[selectedPhoto].src}
              alt={fleetPhotos[selectedPhoto].alt}
              fill
              sizes="94vw"
              className="object-contain"
            />

          </div>

          <div className="flex items-center justify-between gap-3 p-5">

            <button
              type="button"
              onClick={previousPhoto}
              className="cursor-pointer border border-white/20 px-3 py-3 text-sm hover:bg-red-700"
            >
              ← Previous
            </button>

            <p className="text-sm text-neutral-400">
              {selectedPhoto + 1} / {fleetPhotos.length}
            </p>

            <button
              type="button"
              onClick={nextPhoto}
              className="cursor-pointer border border-white/20 px-3 py-3 text-sm hover:bg-red-700"
            >
              Next →
            </button>

          </div>

        </dialog>

        {/* CONTACT AND QUOTE REQUEST */}
        <section
          id="contact"
          className="scroll-mt-24 border-t-4 border-red-700 bg-[#1b1f29] px-6 py-20 md:py-28"
        >

          <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[1fr_1.4fr]">

            <div>

              <p className="mb-5 text-sm uppercase tracking-[0.25em] text-red-400">
                Get in Touch
              </p>

              <h2 className="text-4xl font-light leading-tight md:text-5xl">
                Let's Get
                <span className="block font-semibold">
                  Moving.
                </span>
              </h2>

              <p className="mt-6 text-lg leading-relaxed text-neutral-300">
                Discuss your freight and transportation
                needs with Talhan Express Limited.
              </p>

              <div className="mt-10 border-l-4 border-red-700 bg-white/5 p-6">

                <h3 className="font-semibold">
                  Preparing Your Request
                </h3>

                <ul className="mt-5 space-y-4 text-sm text-neutral-300">

                  {[
                    "Pickup and delivery locations",
                    "Cargo description and estimated weight",
                    "Preferred shipment dates",
                    "Special transportation requirements",
                  ].map((item) => (

                    <li key={item} className="flex gap-3">

                      <span className="text-red-400">✓</span>

                      {item}

                    </li>

                  ))}

                </ul>

              </div>

            </div>

            <div className="text-neutral-950">

              <QuoteForm />

            </div>

          </div>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#101218] px-6 py-12">

        <div className="mx-auto max-w-7xl">

          <div className="flex flex-wrap items-center justify-between gap-8">

            <div>

              <h3 className="text-lg font-semibold tracking-wide">
                Talhan Express Limited
              </h3>

              <p className="mt-3 text-sm text-neutral-400">
                Freight transportation and logistics.
              </p>

            </div>

            <nav className="flex flex-wrap gap-6 text-sm text-neutral-400">

              {navigation.slice(1).map((item) => (

                <a
                  key={item.name}
                  href={item.href}
                  className="hover:text-white"
                >
                  {item.name}
                </a>

              ))}

            </nav>

          </div>

          <div className="mt-10 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 text-xs text-neutral-500">

            <p>
              © 2026 Talhan Express Limited. All rights reserved.
            </p>

            <p>
              Design adapted from{" "}
              <a
                href="https://html5up.net/landed"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white"
              >
                Landed by HTML5 UP
              </a>
              {" · "}
              <a
                href="https://creativecommons.org/licenses/by/3.0/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white"
              >
                CC BY 3.0
              </a>
            </p>

          </div>

        </div>

      </footer>

    </div>
  );
}
