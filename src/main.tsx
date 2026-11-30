import React from 'react'
import ReactDOM from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import App from './App'
import { isEmbed } from './lib/embed'
import './themes.css'
import './index.css'

// inside the Xcode window's iPhone preview the page is a frozen, static snapshot
if (isEmbed) {
  document.documentElement.classList.add('embed')
  // stay pinned to the top of the page
  window.addEventListener('scroll', () => window.scrollY !== 0 && window.scrollTo(0, 0), { passive: true })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion={isEmbed ? 'always' : 'user'}>
      <App />
    </MotionConfig>
  </React.StrictMode>,
)
