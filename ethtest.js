// unit tests for the Eth translator
import { translate, loadDictionary } from './js/translator.js';

(async () => {
  const out = {};
  try {
    await loadDictionary();
    const fwdCases = [
      ['make', 'toEth', 'maketh'], ['the', 'toEth', 'theth'], ['Things', 'toEth', 'Thingeths'],
      ['dogs', 'toEth', 'dogeths'], ['dog', 'toEth', 'dogeth'], ['cat', 'toEth', 'cateth'],
      ['apple', 'toEth', 'appleth'], ['apples', 'toEth', 'appleths'], ['trees', 'toEth', 'treeths'],
      ['quick', 'toEth', 'quicketh'], ['over', 'toEth', 'overeth'], ['lazy', 'toEth', 'lazyeth'],
      ['us', 'toEth', 'useth'], ['is', 'toEth', 'iseth'], ['Hello, World!', 'toEth', 'Helloeth, Worldeth!'],
      ['foxes', 'toEth', 'foxeths'], ['cities', 'toEth', 'citieths'], ['classes', 'toEth', 'classeths'],
      ['has', 'toEth', 'haseth'], ['goes', 'toEth', 'goeseth'], ['does', 'toEth', 'doeseth'], ['says', 'toEth', 'sayseth'],
    ];
    out.fwdFails = fwdCases.filter(([w, d, exp]) => translate(w, d) !== exp).map(c => ({ in: c[0], exp: c[2], got: translate(c[0], c[1]) }));

    const revCases = [
      ['maketh', 'toEn', 'make'], ['theth', 'toEn', 'the'], ['Thingeths', 'toEn', 'Things'],
      ['dogeths', 'toEn', 'dogs'], ['dogeth', 'toEn', 'dog'], ['cateth', 'toEn', 'cat'],
      ['appleth', 'toEn', 'apple'], ['appleths', 'toEn', 'apples'], ['treeths', 'toEn', 'trees'],
      ['quicketh', 'toEn', 'quick'], ['overeth', 'toEn', 'over'], ['lazyeth', 'toEn', 'lazy'],
      ['useth', 'toEn', 'us'], ['iseth', 'toEn', 'is'], ['foxeths', 'toEn', 'foxes'],
      ['citieths', 'toEn', 'cities'], ['classeths', 'toEn', 'classes'],
      ['haseth', 'toEn', 'has'], ['goeseth', 'toEn', 'goes'], ['doeseth', 'toEn', 'does'], ['sayseth', 'toEn', 'says'],
    ];
    out.revFails = revCases.filter(([w, d, exp]) => translate(w, d) !== exp).map(c => ({ in: c[0], exp: c[2], got: translate(c[0], c[1]) }));

    out.sentence = translate('She has three dogs that go fast and the cats say hello.', 'toEth');
    out.roundTrip = translate(out.sentence, 'toEn');
  } catch (e) {
    out.ERROR = String(e && e.stack || e);
  }
  window.__ETH_TEST = out;
})();
