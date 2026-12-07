import { initKit } from '../kit/kit.js?v=1';

const kit = await initKit({
  config: 'cliente.json',
  carta: { itemClass: 'it' },
  imagenes: { lqip: 'img/lqip.json' },
  badge: true,
});
window.__kit = kit;
