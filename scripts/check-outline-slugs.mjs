import { readFileSync } from 'fs';
import { slugify, namesMatch } from '../src/lib/domain/slugify.js';

const slugOverrides = JSON.parse(
  readFileSync(new URL('../DataRequest_Outlines/slug-overrides.json', import.meta.url)),
);

const allSites = [
  { slug: 'apatula-finke', name: 'Apatula - Finke' },
  { slug: 'areyonga', name: 'Areyonga' },
  { slug: 'arlparra-utopia', name: 'Arlparra - Utopia' },
  { slug: 'atitjere-harts-range', name: 'Atitjere - Harts Range' },
  { slug: 'bulman', name: 'Bulman' },
  { slug: 'galiwinku-elcho-is', name: 'Galiwinku - Elcho Is.' },
  { slug: 'gapuwiyak-lake-evella', name: 'Gapuwiyak - Lake Evella' },
  { slug: 'gunbalanya-oenpelli', name: 'Gunbalanya - Oenpelli' },
  { slug: 'kaltukatjara-docker-river', name: 'Kaltukatjara - Docker River' },
  { slug: 'kintore-walungurru', name: 'Kintore - Walungurru' },
  { slug: 'lajamanu', name: 'Lajamanu' },
  { slug: 'maningrida', name: 'Maningrida' },
  { slug: 'milingimbi', name: 'Milingimbi' },
  { slug: 'milyakburra-bickerton-is', name: 'Milyakburra - Bickerton Is.' },
  { slug: 'minjilang-croker-is', name: 'Minjilang - Croker Is.' },
  { slug: 'minyerri', name: 'Minyerri' },
  { slug: 'mt-liebig-amunturangu', name: 'Mt Liebig - Amunturangu' },
  { slug: 'nauiyu-daly-river', name: 'Nauiyu - Daly River' },
  { slug: 'ngukurr', name: 'Ngukurr' },
  { slug: 'nyirripi', name: 'Nyirripi' },
  { slug: 'ramingining', name: 'Ramingining' },
  { slug: 'ti-tree', name: 'Ti Tree' },
  { slug: 'timber-creek', name: 'Timber Creek' },
  { slug: 'titjikala-maryvale', name: 'Titjikala - Maryvale' },
  { slug: 'warruwi-goulburn-is', name: 'Warruwi - Goulburn Is.' },
  { slug: 'wurrumiyanga-nguiu', name: 'Wurrumiyanga - Nguiu' },
  { slug: 'yuendumu', name: 'Yuendumu' },
];

const labels =
  'Nyirripi Apatula Arlparra Areyonga Atitjere Bulman Galiwinku Gapuwiyak Gunbalanya Kaltukatjara Kintore Lajamanu Maningrida Milingimbi Milyakburra Minjilang Minyerri MtLiebig Nauiyu Ngukurr Ramingining TimberCreek TiTree Titjikala Warruwi Wurrumiyanga Yuendumu'.split(
    ' ',
  );

const overrides = {};
const unmatched = [];

for (const label of labels) {
  const fileSlug = slugify(label);
  let siteSlug = slugOverrides[fileSlug] ?? fileSlug;
  if (!allSites.find((s) => s.slug === siteSlug)) {
    const byName = allSites.find((s) => namesMatch(s.name, label));
    if (byName) siteSlug = byName.slug;
    else unmatched.push({ label, fileSlug });
  }
  if (siteSlug !== fileSlug && !slugOverrides[fileSlug]) overrides[fileSlug] = siteSlug;
}

console.log('overrides still needed:', JSON.stringify(overrides, null, 2));
console.log('unmatched after overrides:', unmatched);
console.log(unmatched.length === 0 ? 'OK: 27/27' : 'FAIL');