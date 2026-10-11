# Design system

The brief’s visual language is warm editorial commerce: ivory `#F8F6F1`, secondary `#F0EDE6`, text `#20211F`, borders `#DFDCD4`, olive `#73785C`, deep olive `#444A39`, and sand `#D7CCBC`. Body-muted text is slightly darker than the original suggestion for readability. Every section stays within the light print-like brand theme.

Instrument Serif display and Manrope body fonts are licensed from Fontsource and self-hosted through `next/font/local`. Typography is fluid with `clamp()`. Headlines stay readable when the viewport narrows. Body copy and controls use generous line spacing.

The layout uses fluid 20–72px gutters, a 1720px maximum width, 52–92px section spacing, a deliberate uneven featured collection and clearly structured customer forms. Product surfaces are flat. Controls use 2px radii; swatches and save icons are circles. The primary CTA is deep olive with light text.

Layer tokens: header 20, notifications 50; native dialogs occupy the browser top layer. Images reserve aspect ratios. Mobile collapses are explicit at 767px, with 320px adjustments. Native dialogs supply focus containment, Escape closure, inert background behavior and focus return.

All photographs in `frontend/public/images` are original generated development concept assets. Product data and image URLs are editable in Django Admin. The studio calls out its procedural concept status. Missing assets have a named fallback.
