// Paper formats. Sizes are in millimetres.
// Thermal rolls have a fixed width and a height that follows the content.
// fs is the base text size in mm, pad is the page margin in mm.

export const PAPERS = {
  '58mm': { w: 58, h: null, thermal: true, fs: 2.85, pad: 3.2, label: '58 mm thermal roll' },
  '80mm': { w: 80, h: null, thermal: true, fs: 3.3, pad: 4, label: '80 mm thermal roll' },
  a5: { w: 148, h: 210, thermal: false, fs: 3.75, pad: 11, label: 'A5' },
  a4: { w: 210, h: 297, thermal: false, fs: 4.3, pad: 16, label: 'A4' },
  letter: { w: 215.9, h: 279.4, thermal: false, fs: 4.3, pad: 16, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = '80mm';
