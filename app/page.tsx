"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import QuoteForm from "./QuoteForm";

const navigation = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "#about" },
  { name: "Services", href: "#services" },
  { name: "Our Fleet", href: "#fleet" },
  { name: "Contact", href: "#contact" },
];

const fleetPhotos = [
  {
    src: "/images/truck-front.png",
    alt: "Talhan Express truck front view",
    position: "object-bottom",
  },
  {
    src: "/images/truck-side.png",
    alt: "Talhan Express truck side view",
    position: "object-bottom",
  },
  {
    src: "/images/trailers.png",
    alt: "Talhan Express trailers",
    position: "object-center",
  },
  {
    src: "/images/fleet.png",
    alt: "Talhan Express fleet",
    position: "object-bottom",
  },
];

export default function Home() {
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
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
    <div className="min-h-screen bg-white text-neutral-950">

      {/* RESPONSIVE NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white">

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-3 sm:px-6">

          <a href="/" onClick={() => setMenuOpen(false)}>

            <Image
              src="/images/logo.png"
              alt="Talhan Express Limited"
              width={132}
              height={105}
              className="h-14 w-auto object-contain lg:h-16"
            />

          </a>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden items-center gap-7 text-sm font-semibold lg:flex">

            {navigation.map((item) => (

              <a
                key={item.name}
                href={item.href}
                className="transition-colors hover:text-red-700"
              >
                {item.name}
              </a>

            ))}

          </nav>

          <a
            href="#contact"
            className="hidden bg-red-700 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-red-800 lg:block"
          >
            Request a Quote
          </a>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-11 w-11 cursor-pointer flex-col items-center justify-center gap-[5px] border border-neutral-200 lg:hidden"
          >

            <span
              className={`h-0.5 w-6 bg-black transition-transform duration-300 ${
                menuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />

            <span
              className={`h-0.5 w-6 bg-black transition-opacity duration-300 ${
                menuOpen ? "opacity-0" : "opacity-100"
              }`}
            />

            <span
              className={`h-0.5 w-6 bg-black transition-transform duration-300 ${
                menuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />

          </button>

        </div>

        {/* MOBILE NAVIGATION */}
        <nav
          id="mobile-navigation"
          hidden={!menuOpen}
          className="border-t border-neutral-200 bg-white px-5 pb-5 lg:hidden"
        >

          {navigation.map((item) => (

            <a
              key={item.name}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block border-b border-neutral-100 py-4 text-sm font-semibold hover:text-red-700"
            >
              {item.name}
            </a>

          ))}

          <a
            href="#contact"
            onClick={() => setMenuOpen(false)}
            className="mt-5 block bg-red-700 px-6 py-4 text-center text-sm font-bold text-white hover:bg-red-800"
          >
            Request a Quote
          </a>

        </nav>

      </header>

      <main>

        {/* HERO */}
        <section className="relative flex min-h-[500px] items-center overflow-hidden bg-neutral-950 text-white md:min-h-[600px]">

          <Image
            src="/images/fleet.png"
            alt="Talhan Express truck fleet"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_75%]"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/45 lg:via-black/40 lg:to-transparent" />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-14 sm:px-6 md:py-20">

            <div className="mb-6 h-1 w-14 bg-red-600" />

            <p className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-red-400 sm:text-sm">
              Talhan Express Limited
            </p>

            <h1 className="max-w-4xl text-4xl font-bold uppercase leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
              We Deliver
              <span className="block">Results.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-neutral-100 md:text-lg">
              Freight transportation and logistics.
              Moving your business forward.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap md:gap-4">

              <a
                href="#contact"
                className="bg-red-700 px-8 py-4 text-center text-sm font-bold text-white transition-colors hover:bg-red-800"
              >
                Request a Quote
              </a>

              <a
                href="#fleet"
                className="border border-white/70 px-8 py-4 text-center text-sm font-bold text-white transition-colors hover:bg-white hover:text-black"
              >
                Explore Our Fleet
              </a>

            </div>

          </div>
        </section>

        {/* ABOUT US */}
        <section
          id="about"
          className="scroll-mt-24 bg-white px-5 py-14 sm:px-6 md:py-24 lg:scroll-mt-28"
        >

          <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-2 lg:gap-12">

            <div className="order-2 relative h-80 overflow-hidden bg-neutral-100 lg:order-1 lg:h-[450px]">

              <Image
                src="/images/truck-front.png"
                alt="Talhan Express commercial truck"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain"
              />

            </div>

            <div className="order-1 lg:order-2">

              <div className="mb-5 h-1 w-12 bg-red-700" />

              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-red-700">
                About Us
              </p>

              <h2 className="text-3xl font-bold leading-tight tracking-tight md:text-5xl">
                Your Freight.
                <span className="block">
                  Our Commitment.
                </span>
              </h2>

              <p className="mt-6 text-base leading-relaxed text-neutral-600 md:text-lg">
                Talhan Express Limited is a freight transportation
                and logistics company focused on meeting the
                transportation needs of businesses.
              </p>

              <p className="mt-5 leading-relaxed text-neutral-600">
                Our approach centers on communication,
                transportation planning and understanding each
                customer's shipment requirements.
              </p>

              <a
                href="#services"
                className="mt-8 inline-block bg-red-700 px-7 py-4 text-sm font-bold text-white hover:bg-red-800"
              >
                Explore Our Services
              </a>

            </div>
          </div>
        </section>

        {/* OUR SERVICES */}
        <section
          id="services"
          className="scroll-mt-24 bg-neutral-100 px-5 py-14 sm:px-6 md:py-24 lg:scroll-mt-28"
        >

          <div className="mx-auto max-w-7xl">

            <div className="mb-5 h-1 w-12 bg-red-700" />

            <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
              Our Services
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-600 md:text-lg">
              Freight transportation and logistics solutions
              designed around your business needs.
            </p>

            <div className="mt-8 grid gap-6 md:mt-12 md:grid-cols-2 md:gap-8">

              {[
                {
                  title: "Freight Transportation",
                  image: "/images/truck-side.png",
                  position: "object-bottom",
                  description:
                    "Commercial freight transportation for businesses. Discuss your cargo, destination and shipping requirements with our team.",
                },
                {
                  title: "Logistics & Coordination",
                  image: "/images/trailers.png",
                  position: "object-center",
                  description:
                    "Transportation planning and freight coordination to help organize your shipments from origin to destination.",
                },
              ].map((service) => (

                <article
                  key={service.title}
                  className="group overflow-hidden border border-neutral-200 bg-white transition-all duration-300 hover:border-red-700 hover:shadow-xl"
                >

                  <div className="relative h-56 overflow-hidden md:h-72">

                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className={`object-cover ${service.position} transition-transform duration-700 group-hover:scale-105`}
                    />

                  </div>

                  <div className="border-t-4 border-red-700 p-6 md:p-8">

                    <h3 className="text-xl font-bold tracking-tight md:text-2xl">
                      {service.title}
                    </h3>

                    <p className="mt-4 leading-relaxed text-neutral-600">
                      {service.description}
                    </p>

                    <a
                      href="#contact"
                      className="mt-6 inline-block text-sm font-bold text-red-700 hover:text-red-900"
                    >
                      Discuss Your Shipment →
                    </a>

                  </div>

                </article>

              ))}

            </div>
          </div>
        </section>

        {/* OUR FLEET */}
        <section
          id="fleet"
          className="scroll-mt-24 bg-white px-5 py-14 sm:px-6 md:py-24 lg:scroll-mt-28"
        >

          <div className="mx-auto max-w-7xl">

            <div className="mb-5 h-1 w-12 bg-red-700" />

            <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
              Our Fleet
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-600 md:text-lg">
              Explore the trucks and trailers behind
              Talhan Express Limited.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3 md:mt-10 md:gap-6 lg:grid-cols-4">

              {fleetPhotos.map((photo, index) => (

                <button
                  type="button"
                  key={photo.src}
                  onClick={() => openGallery(index)}
                  className="group relative h-48 cursor-zoom-in overflow-hidden bg-neutral-200 text-left focus-visible:outline-2 focus-visible:outline-red-700 sm:h-64 lg:h-72"
                  aria-label={`View ${photo.alt}`}
                >

                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className={`object-cover ${photo.position} transition-transform duration-700 group-hover:scale-110`}
                  />

                  <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/30" />

                  <span className="absolute bottom-2 right-2 bg-black/70 px-2 py-2 text-xs font-semibold text-white md:bottom-4 md:right-4">
                    View Photo +
                  </span>

                </button>

              ))}

            </div>

          </div>
        </section>

        {/* PHOTO GALLERY */}
        <dialog
          ref={galleryRef}
          aria-label="Fleet photo gallery"
          className="fixed inset-0 m-auto max-h-[92vh] w-[94vw] max-w-6xl overflow-auto bg-neutral-950 p-0 text-white backdrop:bg-black/85"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeGallery();
            }
          }}
        >

          <div className="flex items-center justify-between gap-4 p-4">

            <p className="text-sm font-semibold">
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

          <div className="relative h-[55vh] w-full md:h-[60vh]">

            <Image
              src={fleetPhotos[selectedPhoto].src}
              alt={fleetPhotos[selectedPhoto].alt}
              fill
              sizes="94vw"
              className="object-contain"
            />

          </div>

          <div className="flex items-center justify-between gap-2 p-4">

            <button
              type="button"
              onClick={previousPhoto}
              className="cursor-pointer border border-neutral-600 px-3 py-3 text-sm font-semibold hover:bg-red-700"
            >
              ← Previous
            </button>

            <p className="text-sm text-neutral-400">
              {selectedPhoto + 1} / {fleetPhotos.length}
            </p>

            <button
              type="button"
              onClick={nextPhoto}
              className="cursor-pointer border border-neutral-600 px-3 py-3 text-sm font-semibold hover:bg-red-700"
            >
              Next →
            </button>

          </div>

        </dialog>

        {/* CONTACT AND QUOTE REQUEST */}
        <section
          id="contact"
          className="scroll-mt-24 bg-neutral-100 px-5 py-14 sm:px-6 md:py-24 lg:scroll-mt-28"
        >

          <div className="mx-auto grid max-w-7xl items-start gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-12">

            <div>

              <div className="mb-5 h-1 w-12 bg-red-700" />

              <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
                Let's Get Moving.
              </h2>

              <p className="mt-6 max-w-md text-base leading-relaxed text-neutral-600 md:text-lg">
                Get in touch with Talhan Express Limited
                to discuss your freight and transportation needs.
              </p>

              <div className="mt-8 border-l-4 border-red-700 bg-white p-6">

                <h3 className="text-lg font-bold">
                  Preparing Your Request
                </h3>

                <ul className="mt-5 space-y-4 text-sm text-neutral-600">

                  {[
                    "Pickup and delivery locations",
                    "Cargo description and estimated weight",
                    "Preferred shipment dates",
                    "Any special transportation requirements",
                  ].map((item) => (

                    <li key={item} className="flex items-start gap-3">
                      <span className="font-bold text-red-700">✓</span>
                      {item}
                    </li>

                  ))}

                </ul>

              </div>

            </div>

            <QuoteForm />

          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="bg-neutral-950 px-5 py-10 text-white sm:px-6">

        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col gap-8 md:flex-row md:flex-wrap md:justify-between">

            <div>

              <h3 className="text-xl font-bold">
                Talhan Express Limited
              </h3>

              <p className="mt-3 text-sm text-neutral-400">
                Freight transportation and logistics.
              </p>

            </div>

            <nav className="flex flex-wrap items-center gap-5 text-sm text-neutral-400">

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

          <div className="mt-8 flex flex-wrap justify-between gap-5 border-t border-neutral-800 pt-6 text-xs text-neutral-500 md:text-sm">

            <p>
              © 2026 Talhan Express Limited. All rights reserved.
            </p>

            <a href="#" className="hover:text-white">
              Back to top ↑
            </a>

          </div>

        </div>
      </footer>

    </div>
  );
}