/** True when this page is running inside the Xcode window's iPhone live preview (?embed=1). */
export const isEmbed = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('embed')
