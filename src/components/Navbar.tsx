import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'

type NavbarProps = {
  onLogin: () => void
  onRegister: () => void
}

const links = [
  { label: 'Explore', href: '#explore' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Safety', href: '#safety' },
]

export function Navbar({ onLogin, onRegister }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const reduceMotion = useReducedMotion()

  const closeMenu = () => setOpen(false)

  return (
    <header className="absolute inset-x-0 top-0 z-50 px-4 pt-5 sm:px-6 lg:px-8">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-[90rem] items-center justify-between rounded-full border border-white/25 bg-ink/55 px-5 py-3 shadow-2xl shadow-black/20 backdrop-blur-xl md:px-7"
      >
        <a
          href="#top"
          aria-label="TimeMate home"
          className="font-serif text-2xl italic text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          onClick={closeMenu}
        >
          TimeMate
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-cream/90 transition hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={onLogin}
            className="rounded-full px-4 py-2 text-sm font-medium text-cream transition hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={onRegister}
            className="rounded-full bg-[linear-gradient(110deg,#F4D79A_0%,#E6B16C_48%,#BC7648_100%)] px-5 py-2.5 text-sm font-semibold text-ink shadow-lg shadow-gold/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream"
          >
            Get started
          </button>
        </div>

        <button
          type="button"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
          className="relative z-10 grid size-10 place-items-center rounded-full border border-white/20 text-cream pointer-events-auto md:hidden"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-navigation"
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            className="mx-auto mt-2 max-w-[90rem] rounded-3xl border border-white/20 bg-ink/90 p-5 shadow-2xl backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className="rounded-xl px-3 py-3 text-base text-cream hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  closeMenu()
                  onLogin()
                }}
                className="mt-2 rounded-xl px-3 py-3 text-left text-base text-cream hover:bg-white/10"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => {
                  closeMenu()
                  onRegister()
                }}
                className="mt-2 rounded-full bg-[linear-gradient(110deg,#F4D79A_0%,#E6B16C_48%,#BC7648_100%)] px-5 py-3 font-semibold text-ink transition hover:brightness-110"
              >
                Get started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
