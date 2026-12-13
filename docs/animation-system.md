# Animation system

The storefront uses the existing warm ivory/olive palette, Instrument Serif headings, Manrope body type and original concept photography. Motion directs attention from the object to its details and available shopping actions.

## Ownership and cleanup

`src/lib/motion.ts` registers GSAP, ScrollTrigger and `useGSAP` once, defines shared media conditions, and connects chapter navigation to the active Lenis instance. Every visual component owns a scoped `useGSAP` context and a `gsap.matchMedia()` instance. Contexts revert on unmount; gallery/story contexts also revert before their selected image changes. No component calls `ScrollTrigger.killAll()` or touches another component's timelines.

Card and magnetic-link handlers play timelines or call `quickTo` functions created **inside** the media context. They never create unmanaged event-time tweens. Cleanup removes native listeners and clears the owned pointer transform/alternate opacity. This also removes the identity transform left by overlapping GSAP transform savers.

`Motion` owns one Lenis instance per route, forwards its scroll events to `ScrollTrigger.update`, and advances it through GSAP's ticker using seconds × 1,000. Lag smoothing is disabled centrally for that shared clock, following Lenis's integration guidance. Cleanup unregisters the ticker, scroll/refresh/revert/media listeners, observers and scheduled refresh before destroying Lenis. Font readiness and changes in the main content size refresh geometry through a coalesced animation frame. Next.js retains ownership of route scroll restoration.

Live GSAP media changes preserve the actual viewport scroll position through ScrollTrigger's `revert`/`matchMedia` events. This avoids a jump to the top when removing the final scroll trigger. Chapter navigation synchronizes any native scroll jump before starting its destination animation, centering the selected chapter on the same 55% viewport boundary used by its scroll trigger.

## Choreography

| Interaction | Treatment | Timing / range |
| --- | --- | --- |
| Hero | Coordinated line rise, visible metadata stagger, right-edge image mask and interior settling | Lines 1.15s, image mask 1.35s, image settling 1.65s; shorter on mobile |
| Editorial headings | Server-rendered line frames reveal once inside the viewport; one accessible heading name | 0.95s desktop / 0.65s mobile; 0.09s line stagger |
| Supporting images | One-time inset mask reveals the studio and brand photographs | 1.2s desktop / 0.7s mobile |
| Parallax | Hero copy recedes slightly; studio/brand image interiors travel within oversized fixed frames | Copy −30px; image −3% to +3%; scrub 0.65–0.7s |
| Product cards | Restrained image scale, pointer response and actual alternate photography where available | Scale 1.035; pointer travel ±3px; 0.7s hover |
| Magnetic CTAs | Small pointer response with return on leave/blur | ±5px horizontally, ±4px vertically; 0.35s |
| Organizer story | Three scroll-selected chapters, sticky photo, masked crossfade, direct product/studio links | 0.75s image change; CSS sticky, no ScrollTrigger pin spacing |
| Product gallery | Selected photograph settles inside its existing square frame | 0.65s; thumbnail and native zoom-dialog controls remain available |

Entrances use `power3.out`; scroll-linked image movement uses linear easing. Shopping actions are immediately available during animation. Small copy and product labels retain full opacity, including before their entrance, to preserve contrast. Quick-add stays focusable during its pending request, communicates `aria-disabled`, and guards against duplicate submission, so closing the bag can return focus to its opener.

## Fallbacks and layout stability

- Lenis, scrubbed parallax and automatic story chapter tracking require a fine hover-capable pointer, width ≥1,024px and no reduced-motion preference. Native touch scrolling remains native, including large touch screens.
- Reduced motion removes GSAP effects and Lenis immediately, including when the preference changes while the page is open. Content and selected photography remain readable. Existing dialog CSS transitions are also reduced.
- Mobile/tablet chapters use explicit buttons. All panels occupy the same CSS grid cell and reserve the tallest panel's height; inactive panels are hidden from focus and assistive technology. Switching chapters does not change section height or force mobile scrolling.
- Image aspect ratios, text frames and the existing full-viewport loading reservation exist before hydration. Transforms and masks only affect interiors; no dimensions are animated. The sticky story photograph is height-limited for shorter desktop screens. Stable scrollbar space prevents dialog width changes.
- Native dialogs retain focus trapping and Escape dismissal. Lenis stops while a modal is open, then resumes and refreshes after closing.
- The concept 3D studio continues to render on demand. Its existing static reduced-motion fallback and explicit opt-in remain intact.

See `motion-audit.md` for the audit and measured verification. These effects do not replace normal shopping navigation or delay route transitions.

## Primary references

- [GSAP React lifecycle and scoped contexts](https://gsap.com/resources/React/)
- [GSAP media-query ownership and reversion](https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/)
- [ScrollTrigger global lifecycle events](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.addEventListener()/)
- [Lenis GSAP integration](https://github.com/darkroomengineering/lenis)
