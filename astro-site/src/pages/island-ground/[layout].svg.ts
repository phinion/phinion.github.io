// Still scenery is served as a picture: the browser paints it once and only
// downloads the composition that fits the window.
import css from '../../styles/palette.css?raw';
import { layouts, type Layout } from '../../island/places';
import { groundPicture } from '../../island/artwork.js';

export const getStaticPaths = () => Object.keys(layouts).map(layout => ({params:{layout}}));
export const GET = ({params}:{params:{layout:Layout}}) =>
  new Response(groundPicture(params.layout,css),{headers:{'Content-Type':'image/svg+xml'}});
