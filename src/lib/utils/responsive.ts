import { responsiveImages } from '#lib/data/responsive-images.ts';

/**
 * Case-study images ship at full width (sharp in the slideshow) with a 1200w "-1200.webp"
 * twin for the page, where they never display wider. Images without a twin stay as they are.
 */
export function imageSrcset(src: string) {
	const width = responsiveImages[src];
	return width ? `${src.replace(/\.webp$/, '-1200.webp')} 1200w, ${src} ${width}w` : undefined;
}
