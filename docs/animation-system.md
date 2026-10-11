# Animation system

`HomeMotion` owns the homepage animation scope and hydrates before any timeline mutates that page’s DOM. `Motion` owns the global Lenis lifecycle. `useGSAP` scopes lifecycle and reverts route changes. A GSAP media query isolates effects to `prefers-reduced-motion: no-preference`.

- Hero stagger establishes copy, visual and CTA hierarchy without blocking navigation.
- One-time section entrances use transform/opacity and ScrollTrigger.
- The signature photograph has light scroll-linked translation on larger screens.
- Product image scale and button responses use CSS transitions.
- Selected CTAs have small pointer-based magnetic movement only on fine-pointer devices.
- Lenis is created only for desktop pointer users and its RAF runs from GSAP’s ticker. It forwards scroll updates to ScrollTrigger and cleans up on unmount. Native touch scrolling remains native. Dialog state bypasses smoothing and locks the document.
- Native dialogs enter with restrained opacity/translation; reduced motion disables transitions.
- React Three Fiber renders the concept scene on demand; orbit interaction causes frames only when needed. Reduced motion starts with a static reference image and the customer can explicitly opt into 3D.

Animation is never needed to read content or choose options. Route navigation uses native Next.js transitions/loading boundaries. No custom transition overlay delays a route.
