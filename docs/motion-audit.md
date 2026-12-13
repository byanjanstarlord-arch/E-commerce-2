# Motion audit — 11 October 2026

## Existing system and changes

| Audit finding | Implemented response |
| --- | --- |
| Hero copy and photograph entered through independent generic fades/scales | One coordinated hero timeline: masked editorial lines, restrained metadata stagger, clipped photo reveal and image settling |
| Entire sections started at opacity zero, with the same entrance treatment | Heading-specific reveals and smaller leaf entrances; section content and shopping controls remain present |
| Signature parallax translated the entire image frame | Purposeful desktop motion uses oversized image interiors inside fixed studio/brand frames; hero copy has a small receding offset |
| Product-image hover lived in CSS; magnetic events created GSAP tweens without teardown | Scoped hover timelines and quickTo functions; listeners and owned inline styles revert on media changes and unmount |
| Lenis only checked preferences on its initial mount | Reactive media ownership, synchronized GSAP ticker, modal pause/resume, route cleanup, font/content refresh and native touch fallback |
| Organizer story was a static photograph and feature pair | Three scroll-driven desktop chapters with detail photography; accessible mobile selectors in a stable shared panel frame |
| Product gallery replaced photography without a transition | Masked settling inside the existing gallery frame; variant, quantity, zoom, wishlist and cart behavior preserved |

The brand, catalog, product prices, cart API, wishlist, configurator rules and checkout API were preserved. Original photography remains labeled as concept imagery.

## Issues caught during verification

1. Live reduced motion initially left an identity matrix on card media because overlapping quickTo transform savers restored each other's baseline. Component cleanup now removes that owned transform and alternate-image opacity.
2. Removing all ScrollTriggers during a media refresh reset scroll position to zero. The global motion owner now preserves the viewport through the public revert/media lifecycle events.
3. Disabling quick-add during its asynchronous request made its native dialog unable to return focus to the button. Quick-add now retains focus, uses aria-disabled for its pending state, and explicitly blocks repeat submission.
4. Chapter navigation synchronizes native jumps and centers the selected chapter on its scroll activation boundary. Button selection no longer inadvertently activates the following chapter.
5. Re-enabling motion while pointer or keyboard focus was already inside a card did not generate a new enter event. The new context initializes from the actual hover/focus state.
6. The full accessibility audit caught low contrast in below-fold labels at partial opacity. Small copy and card labels now retain full opacity. The wordmark and bag control include literal spaces between their visible words/counts to match their accessible names.
7. The previous performance script passed a CLI-only preset option to the Node API, so its desktop-labeled report used mobile settings. It now loads Lighthouse's official desktop configuration and verifies the resulting form factor; prior desktop-labeled scores are not a valid desktop comparison.

## Verification

- Production build, strict type checking, lint and source formatting checks passed.
- All nine commerce/motion browser scenarios passed in the complete run. After the final contrast and label changes, the three affected motion scenarios and responsive/accessibility scenario were rechecked and passed.
- Normal-motion homepage checks include text contrast and visible-label matching. Reduced-motion Axe checks reported zero violations in the selected WCAG 2/2.1/2.2 AA rules across homepage, shop, product, studio, account and contact. Audits wait for studio price validation to settle so pending-control styles cannot race the snapshot.
- Responsive checks covered widths 320, 375, 768, 1,024 and 1,440px, with no horizontal overflow. Touch chapter controls, gallery selection/zoom and focus return passed.
- The live preference test confirms exact card-frame bounds, removal/recreation of Lenis, pointer style cleanup, restored hover state, modal pause/resume and three repeated home/shop navigation cycles. Mobile chapter changes preserve section height exactly.
- Desktop/mobile hero and selected story photographs were visually reviewed. Screenshots are under `docs/screenshots/`.

| Profile | Performance | Accessibility | Best practices | SEO | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | 100 | 100 | 100 | 66 | 0.69s | 0.00018 | 0ms |
| Mobile — fresh browser | 93 | 100 | 100 | 66 | 3.25s | 0.00003 | 59ms |
| Mobile — first sample | 85 | 100 | 100 | 66 | 2.69s | 0.00041 | 435ms |

The mobile scores varied across the two samples. Both are retained, rather than reporting only the faster one. The latest script isolates profiles in fresh browsers. All measured CLS values are below 0.001; this is evidence of stable local layout, not a claim of universally zero shifts. Mobile LCP still exceeds 2.5s, and INP was not measured. See `verification.md` for performance context and the unchanged deployment limitations.

