// The island as a standalone picture for the homepage.
import css from '../styles/palette.css?raw';
import { postcard } from '../island/artwork.js';

export const GET = () => new Response(postcard(css),{headers:{'Content-Type':'image/svg+xml'}});
