import { Link } from 'react-router'

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'Explore Cafes', to: '/explore' },
  { label: 'Favorites', to: '/favorites' },
  { label: 'Search history', to: '/history' },
  { label: 'Profile', to: '/profile' },
]

function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-3">
        <section aria-labelledby="footer-about">
          <h2 id="footer-about" className="text-base font-semibold text-stone-900">
            About CafeFinder
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-stone-600">
            A friendly guide to finding your next favorite neighborhood cafe.
          </p>
        </section>

        <nav aria-labelledby="footer-links">
          <h2 id="footer-links" className="text-base font-semibold text-stone-900">
            Quick links
          </h2>
          <ul className="mt-3 space-y-2">
            {quickLinks.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-stone-600 transition-colors hover:text-emerald-800 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section aria-labelledby="footer-contact">
          <h2 id="footer-contact" className="text-base font-semibold text-stone-900">Ready to explore?</h2>
          <p className="mt-3 text-sm leading-6 text-stone-600">
            Find a new neighborhood favorite from the sample cafe guide.
          </p>
          <Link
            to="/explore"
            className="mt-3 inline-flex rounded-full bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          >
            Browse cafes
          </Link>
        </section>
      </div>

      <div className="border-t border-stone-100 px-6 py-5 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} CafeFinder. All rights reserved.
      </div>
    </footer>
  )
}

export default Footer
