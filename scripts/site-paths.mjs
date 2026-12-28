const rawBase = process.env.ATLAS_BASE || '/';
export const siteBase = rawBase.endsWith('/') ? rawBase : rawBase + '/';
export const outputDir = siteBase === '/' ? 'dist' : 'dist-subpath';
