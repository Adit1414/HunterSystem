import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { ITEM_ARTWORK, resolveItemArtwork } from './itemArtwork.js';
import { ITEM_DESCRIPTIONS } from '../../../backend/src/services/rewardGenerator.js';

const packs = ['items3', 'items2', 'items'];
const assets = Object.fromEntries(packs.flatMap(pack =>
    readdirSync(new URL(`../../assets/${pack}/`, import.meta.url))
        .filter(file => file.endsWith('.png'))
        .map(file => [`../../assets/${pack}/${file}`, `${pack}/${file}`])
));

test('every obtainable item has artwork in an existing asset pack', () => {
    for (const name of [...Object.keys(ITEM_DESCRIPTIONS), "Ice Monarch's blessing"]) {
        assert.ok(ITEM_ARTWORK[name], `Missing mapping: ${name}`);
        assert.ok(resolveItemArtwork({ name }, assets), `Missing image: ${name}`);
    }
});

test('artwork always uses the highest priority pack with an appropriate candidate', () => {
    for (const [name, candidates] of Object.entries(ITEM_ARTWORK)) {
        const expectedPack = packs.find(pack => candidates.some(file => assets[`../../assets/${pack}/${file}`]));
        assert.ok(expectedPack, `No candidates exist: ${name}`);
        assert.equal(resolveItemArtwork({ name }, assets).src.split('/')[0], expectedPack, name);
    }
});

test('unknown items get type artwork and names accept case and curly apostrophes', () => {
    for (const type of ['weapon', 'armor', 'accessory', 'consumable']) {
        assert.ok(resolveItemArtwork({ name: 'Legacy item', type }, assets));
    }
    assert.deepEqual(
        resolveItemArtwork({ name: ' Ice Monarch’s Blessing ' }, assets),
        resolveItemArtwork({ name: "Ice Monarch's blessing" }, assets)
    );
});
