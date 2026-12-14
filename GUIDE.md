# Orvestra Interiors: code guide

## 1. What it is built with
| Tool | Job |
|---|---|
| Astro | Joins the section files into one HTML page |
| HTML | Text and structure |
| CSS | Colours, spacing, layout |
| JavaScript | Space pages, enquiry form, scroll |
| Three.js r128 (CDN) | Draws the 3D rooms |

## 2. Folder map
```
src/pages/index.astro    page shell and section order
src/components/*.astro   one file per section
src/styles/global.css    all styling
public/js/config.js      phone number, photo list
public/js/app.js         navigation and form
public/js/scene.js       3D rooms, camera, snapshots
public/images/           your photos
```
Files in `public/` are copied unchanged. `npm run build` puts the finished site in `dist/`.

## 3. Sections, top to bottom
| File | On screen | Notes |
|---|---|---|
| Header.astro | Top menu | Links jump to section ids |
| index.astro | 3D canvas, floating WhatsApp button | |
| Tour.astro | Scroll captions | One block per camera stop |
| Spaces.astro | Choose a space | Cards link to #kitchen and so on |
| RecentIdeas.astro | Three idea cards | |
| Projects.astro | Case study | [brackets] are placeholders |
| Process.astro | How it works | Drafted steps: confirm them |
| Packages.astro | Three packages | Prices are placeholders |
| Reviews.astro | Client reviews | Placeholders |
| Journal.astro | Article titles | "Coming soon" |
| Contact.astro | Enquiry form | WhatsApp and call buttons |
| SpacePages.astro | Six planning pages | Hidden until picked |

## 4. Code flow
1. The browser loads index.html: all sections, with space pages hidden.
2. Three.js loads, then config.js, app.js, scene.js. Order matters: later files use earlier values.
3. app.js sets the call button, then `route()` checks the address. `#kitchen` shows that page and hides the home page.
4. scene.js builds the room, takes 10 snapshots for the picture slots, then starts the animation loop.
5. Scrolling moves the camera along a path.

### Enquiry journey
Space card -> space page -> pick options -> "Continue to enquiry" -> options copied into the form -> "Send on WhatsApp".
- With a PHONE number: WhatsApp opens with the message filled in.
- Without one: the message is copied and your QR chat link opens.

Enquiries are **not saved** anywhere. A visitor who doesn't press send in WhatsApp is lost.

## 5. app.js
| Part | Does |
|---|---|
| `$` | Finds an element by id |
| `route()` | Switches between home and space pages |
| `SV` | Maps a space name to a form service |
| `.plan` handler | Carries choices into the form |
| `#f` handler | Builds and sends the message |

## 6. scene.js
| Part | Does |
|---|---|
| Renderer, environment | Drawing setup and reflections |
| `tex`, `std`, `col` | Textures and materials |
| `add`, `box`, `cyl` | Shape helpers |
| Furniture blocks | Living, TV, kitchen, wardrobe, dining, plants |
| Lights | Sun, ceiling lights, shadows |
| `pos`, `look` | Camera position and target per stop |
| `shots` | Camera views for picture slots 0-9 |
| `loop` | Smoothly follows the scroll |

Positions are `x` (left/right), `y` (height), `z` (depth; more negative is further in).

## 7. Common changes
- **Phone:** `PHONE` in config.js.
- **Photo:** add to public/images, then list it in `PHOTOS`. Slots: 0 Living, 1 TV, 2 Kitchen, 3 Wardrobe, 4 Dining, 5 Whole home, 6-8 Ideas, 9 Enquiry.
- **Text or price:** edit that section's component.
- **Colours:** global.css. 3D colours are in scene.js.
- **WhatsApp QR link:** it appears in index.astro and Contact.astro.
- **New section:** create a component, import and place it in index.astro, add a menu link.
- **New space:** update Spaces.astro, SpacePages.astro, `SV` in app.js, and `shots` if it needs a new picture.
- **New camera stop:** add a caption in Tour.astro and a point in `pos` and `look`. In `loop`, raise the `5` (stops minus one) and `6`.

## 8. Troubleshooting
- Blank 3D background: check internet, then the browser console (F12).
- `npm` not found: install Node.js and reopen VS Code.
- Opening index.astro directly does nothing: use `npm run dev`.

## 9. Possible next improvements
- Move text, prices and spaces into one data file.
- Save enquiries through a form service or small server.
- Split scene.js into one file per room.

## 10. Latest changes
- Header now has only the name and "Enquire now".
- Process.astro is a five-step timeline.
- Space pages show six finish options, created by `ideas()` in scene.js. Edit the `looks` list to change names, colours and descriptions. SpacePages.astro only holds an empty `.ideas` grid.
- The camera pauses at each stop; room dividers, window and contact shadows are near the lights block in scene.js.

## 11. Enquiry panel (replaces the form at the bottom)
The form now lives in EnquiryDrawer.astro. `openEnquiry()` in app.js opens it from the side tab, any "Enquire" link and the idea cards. Contact.astro is now only a closing call to action.
The false ceiling is under "False ceiling" in scene.js.

## 12. Forms and sample content
EnquiryForm.astro is used twice: in the side panel and at the end of the page. Edit it once to change both.
Projects.astro and Reviews.astro hold SAMPLE content. Replace it before launch. Packages have no prices. Journal is commented out in index.astro.
