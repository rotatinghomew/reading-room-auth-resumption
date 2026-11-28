import { createPublicKey, verify } from 'node:crypto';

export async function checkDomainFixtures(assert, fixture, url) {
  function get(path, scene = fixture.initialScene) {
    return (fixture.scenes[scene].routes['GET ' + path] ?? fixture.routes['GET ' + path]).body;
  }
  function keyed(keys, kid) {
    return createPublicKey({ key: keys.find(key => key.kid === kid), format: 'jwk' });
  }
  function unseal(row, keys) {
    const bytes=Buffer.from(row.data,'base64url');
    assert.ok(verify(null,bytes,keyed(keys,row.kid),Buffer.from(row.sig,'base64url')));
    return JSON.parse(bytes);
  }

  const backup=get('/restore/backup');
  const original=get('/restore/journal');
  const [east,west]=original.pages.map(page=>unseal(page,[original.key]));
  assert.equal(east.after,backup.sources.east);
  assert.ok(west.after>backup.sources.west);
  const reset=east.records.find(row=>row.kind==='password-reset');
  assert.ok(reset.generation>backup.accounts.find(row=>row.card===reset.card).credentialGeneration);
  const later=get('/restore/journal','newDeskEvents');
  const repaired=get('/restore/journal','pagesFilled');
  const [eastLater]=later.pages.map(page=>unseal(page,[later.key]));
  const [,westRepaired]=repaired.pages.map(page=>unseal(page,[repaired.key]));
  assert.equal(eastLater.records.at(-1).card,'E-21');
  assert.equal(westRepaired.after,backup.sources.west);
  assert.equal(get('/restore/issuers','pagesFilled').reportedOnline[0].epoch,backup.issuingEpoch);
}
