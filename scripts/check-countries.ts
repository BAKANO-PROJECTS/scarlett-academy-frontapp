// Self-check del normalizador de teléfonos y correos: tsc + node (ver commit).
import assert from 'node:assert/strict'
import { countryByCode, e164, emailSuggestion } from '../src/config/countries'

const EC = countryByCode('EC')
for (const raw of ['0995254965', '995254965', '593995254965', '5930995254965', '+593 99 525 4965', '+593 (0) 99-525-4965']) {
  assert.equal(e164(raw, EC), '+593995254965', raw)
}
assert.equal(e164('09952549', EC), null)
assert.equal(e164('3001234567', countryByCode('CO')), '+573001234567')
assert.equal(e164('+57 300 123 4567', countryByCode('CO')), '+573001234567')
assert.equal(e164('305 555 1234', countryByCode('US')), '+13055551234')
assert.equal(e164('1 305 555 1234', countryByCode('US')), '+13055551234')
assert.equal(emailSuggestion('nicole@gmial.com'), 'nicole@gmail.com')
assert.equal(emailSuggestion('nicole@hotmial.com'), 'nicole@hotmail.com')
assert.equal(emailSuggestion('nicole@gmail.com'), null)
assert.equal(emailSuggestion('nicole@empresa.ec'), null)
console.log('countries OK')
