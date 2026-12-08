# The Address Restaurant

Open index.html in Chrome. This is a static HTML, CSS and JavaScript website preview for a café and restaurant. It uses local WebP assets and needs no build step.

## Benchmark

The ten references below were inspected through their public page content. The mobile Chrome probe was denied network access for all ten, so this table covers public content and navigation structure. Live reference interaction, animation, checkout and visual behavior on specific devices remain unverified. The separate Chrome tests apply to The Address itself.

| Reference | Finding | Application |
| --- | --- | --- |
| [Starbucks UK](https://www.starbucks.co.uk/menu) | Menu separates drink types and food with clear labels. | Coffee and breakfast get explicit categories. |
| [KFC UK](https://www.kfc.co.uk/menu/for-one) | Meal group describes who it serves. Store selection qualifies availability. | Use descriptive labels and avoid promising availability until a store integration exists. |
| [McDonald’s US](https://www.mcdonalds.com/us/en-us/full-menu.html) | Category routes and a direct order action support distinct tasks. | The main menu opens independently of booking. |
| [Pret](https://www.pret.com/en-US) | Café categories use everyday names including coffee, bakery and sandwiches. | Use food and drink terms guests already know. |
| [Nando’s UK](https://www.nandos.co.uk/food/menu) | Its menu exposes a restaurant selection route. | Provide a separate visit section for confirmed location and hours. |
| [Chipotle](https://www.chipotle.com/order/build/burrito-bowl?restaurant=894) | Required choices are grouped and labeled at the point of action. | Put date, time and party size together in the booking preview. |
| [Dishoom](https://www.dishoom.com/) | Restaurant atmosphere, menus and booking are given distinct space. | Use café imagery and put booking alongside the menu action. |
| [Sweetgreen](https://www.sweetgreen.com/) | Category controls and short ingredient descriptions help people scan dishes. | Show a filterable image menu with a short description per dish. |
| [Wagamama](https://www.wagamama.com/menu) | Menu categories and dietary filters are grouped. | Keep filters adjacent to the cards. Add dietary and allergen details after staff verify them. |
| [Five Guys](https://www.fiveguys.com/menu/) | Nutrition and allergen guidance has its own route. | Keep verified allergen guidance easy to reach when available. |

## Art direction

Considered a bright coffee-counter direction with mint accents and a clean grid, and a warm neighborhood dining room with walnut, cream and copper. Selected the warm direction to cover both coffee and sit-down meals. The low-left hero copy comes from our Nothing tour. The rounded opening, tonal cards and oversized closing wordmark adapt Hims findings. The phone action bar adapts Tesla. The in-page reservation panel adapts the compact interaction pattern discussed in the tours. The menu uses a swipeable row and a position control on phones and a grid on larger screens.

## Preview and launch

- The supplied Loyverse export and menu workbook contain the same 63 priced items. The site uses the supplied menu copy in English and matches 52 items to supplied menu photos. Other items use text-only cards. The interface remains bilingual.
- The reservation preview validates a date and displays a local summary. It sends no personal data, booking, order or payment.
- Before launch, confirm the address, opening hours, restaurant contact, allergens, and any pricing changes.
- Connect a supported reservations or ordering provider if needed. Verify availability, the customer confirmation, and what staff receive. Keep provider secrets server-side.
- Chrome checks use a 390 px phone, 360 px Android-sized viewport, 768 px tablet, and 1440 px desktop. These are viewport checks. They cover menu filtering, booking preview, motion persistence and horizontal overflow. Phone checks include Escape and focus recovery. Real devices and live provider flows remain open.

## Reference baseline review

- Use the full-bleed phone hero and inset desktop frame. Keep café photography, the red and charcoal palette and low headline placement.
- Use the mobile dock for Menu, Book a table and More. Keep preferences inside More on phones.
- Search the supplied dishes by name or ingredient. Show closest suggestions when the search has no direct result.
- Offer English, Kiswahili, Arabic, Spanish, French and Simplified Chinese for the interface, with authored light and dark themes and motion preferences. Identify the supplied English menu copy with a localized notice. Keep the existing food photographs in both themes. Swap the hero image with the theme. Confirm Kiswahili wording with the owner before launch.
- Add verified reviews, business facts and a booking connection when supplied. The local booking summary is a preview.

## Viewport checks

Measure Hero, Menu, Café and Visit with its footer as separate viewport-sized sections. Keep dock clearance inside the section height. Let larger text or content reflow. Suspend assisted scrolling during form editing, dialogs and reduced motion. Run `node work/address-test.cjs` from the workspace root.

## Supplied photography

Use the family dining campaign images for the hero. The generated day and night artwork uses the restaurant’s blue walls, honey-toned wooden tables and black dining chairs as visual references. Use the supplied logo in the website header. Use the portrait variants for phones and portrait tablets. In the Light hero, use a neutral wall based on the brand white and gray. Base the plated chicken, rice and greens on the supplied menu photo. Use the supplied storefront photo for the café section. The logo and menu photos use the supplied assets. Stock levels, private workbook fields and delivery details are excluded.

## Opening design review

Show families browsing the restaurant a welcoming shared meal and give them a clear route to the menu. Use the MotionSites benchmark’s separate areas for imagery and the primary action as the composition reference. Use The Address family scene as the distinctive detail.

Keep the desktop copy in the empty area next to the family. On phones, keep the photo full width and put the headline and menu link on the theme surface below it. Keep the primary action above the dock. Use charcoal and brand white for the two copy surfaces and deep red for the main action. Use a 2.15–3.6 rem display range on phones and a 3–6 rem range on wide screens. Add a short localized description drawn from the restaurant menu.

Compare early and settled views at 390 × 844 and 1440 × 900. Verify both themes. Block the hero image at 320 × 568 with reduced motion and confirm that the themed fallback and menu link work. Browser checks use emulation. The booking flow is still a preview.

## Menu cards

Use square photo tiles with the dish name below. Open the dish details with the plus button to see the price. Keep two rows on desktop. On phones, use up to three rows when the existing square photo size, captions and slider fit above the dock. Use fewer rows when the viewport is short or the result set is small. The position slider advances by column. The previous side-by-side design is catalogued in the component variants guide. [DoorDash menu reference](https://www.doordash.com/store/kinky-lizard-espresso-east-perth-33168969/)

## Current palette

The shared stylesheet defines red #FF0000, fire-engine red #C80018, raisin black #1D1E27, Davy’s gray #4B4E53 and anti-flash white #EDF2F4. Light and dark modes map those swatches to shared roles. The deeper red carries primary actions with light text.
