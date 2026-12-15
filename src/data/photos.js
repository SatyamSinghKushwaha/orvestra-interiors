// REAL PHOTOS. Put a file in public/images and list it here to replace a 3D picture everywhere it appears.
// The name is the space, a dash, then the look or view. Example: 'kitchen-graphite': '/images/my-kitchen.jpg'
const real = {
};
export const pic = key => real[key] ? { src:real[key] } : { src:`/images/rooms/${key}.webp`, srcset:`/images/rooms/${key}-sm.webp 640w, /images/rooms/${key}.webp 1280w` };
