# Orvestra Interiors: code guide

## 1. Folder map
```
src/pages/index.astro          home page: section order
src/pages/spaces/[slug].astro  template for every space page
src/data/spaces.js             ALL space text, looks, layouts, measurements, form options
src/data/walk.js               walkthrough captions
src/data/photos.js             swap 3D pictures for real photos
src/layouts/Base.astro         page shell: header, footer, panels, scripts
src/components/*.astro         one file per section
src/styles/global.css          all styling; colours and fonts are at the top
public/js/config.js            phone number
public/js/app.js               menu, enquiry form, look picker
public/js/walk.js              walkthrough movement and speed control
public/js/rooms.js             the 3D home: materials, furniture, lights, camera stops
public/images/rooms, walk      pictures made from the 3D home
tools/render-photos.mjs        makes those pictures
tools/sets.js                  study, pooja and bathroom (pictures only, not in the walkthrough)
```

## 2. How the walkthrough works
1. A photo of the first room shows straight away. The 3D loads after the page is ready, then fades in.
2. Scrolling moves the camera between the stops in `STOPS` (end of rooms.js). Drag sideways to look around.
3. Speed: objects sharing a material are merged, shadows are drawn once, and nothing is drawn while you are still. If frames are slow, sharpness drops while moving and returns when you stop.
4. If 3D is missing or very slow, or data saver is on, the photos change room by room instead.

Testing: add `?photos` to the address to force photos, or `?3d` to force 3D.

## 3. Common changes
- **Phone:** `PHONE` in config.js, with country code. Call links stay hidden until it is set.
- **Text, measurements, layouts, form options:** src/data/spaces.js.
- **A real photo:** put it in public/images and list it in src/data/photos.js.
- **Look colours:** `looks` in spaces.js, then `npm run photos`.
- **Furniture:** rooms.js, then `npm run photos`. For one space: `npm run photos kitchen`.
- **New space:** add it to `spaces` in spaces.js and to `order` in Spaces.astro, then run `npm run photos`.
- **New walkthrough stop:** add a caption in walk.js and a matching entry in `STOPS`, then `npm run photos walk`.
- **WhatsApp QR link:** in Base.astro and EnquiryForm.astro.

## 4. Enquiries
Any link with `data-enquire` opens the side panel. Space pages pass on the chosen options and look.
- With a PHONE number, WhatsApp opens with the message filled in.
- Without one, the message is copied and the QR chat link opens.

Enquiries are **not saved** anywhere. A visitor who doesn't press send in WhatsApp is lost.

## 5. Before launch
- Replace the SAMPLE project (Projects.astro) and SAMPLE reviews (Reviews.astro).
- Set `PHONE`.
- Check the measurements and "What we plan with you" lists in spaces.js against what you offer.

## 6. Troubleshooting
- Walkthrough shows photos only: open with `?3d` and check the browser console (F12).
- "Node.js is not supported by Astro": install Node.js 20 or newer.
