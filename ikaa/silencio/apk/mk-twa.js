// Crea twa-manifest.json para NO HABLES VR (Meta Quest) usando Bubblewrap de Meta.
// Uso: GROOT=$(npm root -g) node mk-twa.js
const path = require('path');
const core = require(path.join(process.env.GROOT, '@meta-quest/bubblewrap-cli/node_modules/@meta-quest/bubblewrap-core'));
(async () => {
  const t = await core.TwaManifest.fromWebManifest('https://ikaa-claus.github.io/ikaa/silencio/manifest.json');
  t.packageId = process.env.PKG || 'com.vrsandia123.nohables';
  t.name = 'NO HABLES VR'; t.launcherName = 'NO HABLES VR';
  t.isMetaQuest = true; t.horizonOSAppMode = 'immersive';   // abre directo en VR
  t.enableMicrophone = true;                                // chat de voz + los monstruos te oyen
  t.appVersionCode = +(process.env.VCODE || 1); t.appVersionName = process.env.VNAME || '0.1.0';
  t.minSdkVersion = 29;                                     // Quest 2, 3 y 3S
  t.signingKey = { path: './silencio.keystore', alias: 'silencio' };
  await t.saveToFile('./twa-manifest.json');
  console.log('twa-manifest.json listo');
})().catch(e => { console.error(e); process.exit(1); });
