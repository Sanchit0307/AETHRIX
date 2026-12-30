import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Centralize plugin registration so ScrollTrigger is registered exactly once.
gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }
