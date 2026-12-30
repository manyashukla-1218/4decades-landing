# 4Decades Landing Page

My own version of the [4decades.careers](https://4decades.careers) landing page, built as a frontend assignment for FinTree. The content and sections come from the current site; the layout, colours, visuals and animations are a new design.

**Live demo:** ADD_VERCEL_LINK_HERE

## Tech stack

- React 18
- Vite
- Framer Motion
- Plain CSS and HTML canvas

## Highlights

| Section              | What happens                                                  | How it works                                        |
| -------------------- | ------------------------------------------------------------- | --------------------------------------------------- |
| Hero                 | 40 bars for 40 years react to the pointer and selected career | React state + spring animation                      |
| Background           | Drifting glows and connected dots                             | CSS keyframes + canvas with `requestAnimationFrame` |
| Advice cards         | Cards stack over each other                                   | CSS `position: sticky`                              |
| 5 steps              | A road fills as you scroll, with interactive sample cards     | `useScroll`, `useTransform`, SVG path               |
| Careers              | 3D wheel with auto-rotate, click and swipe                    | CSS 3D transforms + Framer Motion                   |
| Inside the programme | Cards move sideways while you scroll (large screens)          | Sticky container + `useTransform`                   |
| Advisors             | Drag or swipe carousel                                        | `drag="x"`                                          |
| Buttons              | Follow the pointer, rotating gradient border                  | `useSpring` + conic gradient                        |

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Then open the link shown in the terminal. For a production build use `npm run build` and `npm run preview`.

## Project structure

```
src/
  main.jsx    entry point
  App.jsx     sections and animated components
  data.js     text content (steps, careers, advisors, reviews, FAQs)
  style.css   theme, layout and responsive rules
```

## Responsive and accessibility

- Layouts adapt for mobile and desktop.
- Framer Motion respects the "reduce motion" setting, and the canvas animation is switched off for it.

## Scope and limitations

- Landing page only: login, sign up, payment and other pages link to the original site.
- Sample cards and the video preview are illustrations, not real tests or videos.
- Advisor photos are loaded from 4decades.careers.

## Use of AI

I used AI (Claude) to help design and write the code, which the assignment allows.
