// Candidate filenames are searched by pack priority, then by suitability.
// Keeping this mapping by name also gives existing inventory items their artwork.
export const ITEM_ARTWORK = {
    'Iron Dagger': ['dark_fantasy_emerald_dagger.png', 'iron_sword.png'],
    'Wooden Staff': ['dark_fantasy_blue_crystal_staff.png', 'stick.png'],
    'Short Sword': ['dark_fantasy_scimitar.png', 'equipment-sword.png', 'iron_sword.png'],
    'Training Bow': ['dark_fantasy_recurve_bow_quiver.png', 'equipment-bow.png', 'bow.png'],
    'Steel Blade': ['dark_fantasy_katana_with_sheath.png', 'equipment-sword.png', 'iron_sword.png'],
    "Mage's Staff": ['dark_fantasy_purple_gem_staff.png', 'magic-arcane.png', 'blaze_rod.png'],
    "Hunter's Longbow": ['dark_fantasy_recurve_bow_quiver.png', 'equipment-bow.png', 'bow.png'],
    'Battle Axe': ['dark_fantasy_double_axe.png', 'equipment-axe.png', 'iron_axe.png'],
    'Crimson Edge': ['ruby_spiked_sword.png', 'equipment-sword.png', 'gold_sword.png'],
    'Arcane Scepter': ['dark_fantasy_purple_gem_staff.png', 'magic-arcane.png', 'blaze_rod.png'],
    'Shadow Bow': ['dark_fantasy_heavy_crossbow.png', 'equipment-bow.png', 'bow.png'],
    'Frost Hammer': ['dark_fantasy_war_hammer.png', 'equipment-hammer.png', 'iron_axe.png'],
    'Demon Fang': ['dark_fantasy_emerald_dagger.png', '06_wyvern_curved_fang.png', 'iron_sword.png'],
    'Staff of the Ancients': ['dark_fantasy_blue_crystal_staff.png', 'magic-arcane.png', 'blaze_rod.png'],
    'Moonlight Arrows': ['dark_fantasy_recurve_bow_quiver.png', 'arrow.png'],
    "Titan's Maul": ['dark_fantasy_war_hammer.png', 'equipment-hammer.png', 'iron_axe.png'],
    "Sovereign's Wrath": ['skull_rune_sword.png', 'equipment-sword.png', 'diamond_sword.png'],
    'World Tree Staff': ['dark_fantasy_purple_gem_staff.png', 'world-tree.png', 'blaze_rod.png'],
    'Void Reaper': ['dark_fantasy_primitive_scythe.png', 'equipment-sword.png', 'diamond_hoe.png'],
    'Dragon Slayer': ['ruby_spiked_sword.png', '13_dragonslayer_lance_tip.png', 'diamond_sword.png'],

    'Leather Vest': ['leather_chestplate.png'],
    'Cloth Robe': ['leather_chestplate.png'],
    'Iron Helmet': ['iron_helmet.png'],
    'Worn Boots': ['leather_boots.png'],
    "Knight's Plate": ['iron_chestplate.png'],
    'Mage Robes': ['leather_chestplate.png'],
    'Steel Greaves': ['iron_leggings.png'],
    "Hunter's Cloak": ['leather_chestplate.png'],
    'Dragonscale Mail': ['02_smoldering_reverse_scale.png', 'chainmail_chestplate.png'],
    'Shadowweave Robes': ['leather_chestplate.png'],
    'Titanium Armor': ['iron_chestplate.png'],
    'Phoenix Mantle': ['leather_chestplate.png'],
    'Immortal Plate': ['diamond_chestplate.png'],
    'Astral Vestments': ['diamond_chestplate.png'],
    'Demon Lord Armor': ['chainmail_chestplate.png'],
    'Celestial Garb': ['gold_chestplate.png'],
    "Monarch's Regalia": ['gold_chestplate.png'],
    'Eternal Night Armor': ['diamond_chestplate.png'],
    'Divine Protection': ['06_divine_bulwark.png', 'combat-block.png', 'diamond_chestplate.png'],
    'World Breaker Plate': ['diamond_chestplate.png'],

    'Simple Ring': ['gold_nugget.png'],
    'Leather Band': ['lead.png'],
    'Bronze Amulet': ['gold_ingot.png'],
    'Glass Earring': ['quartz.png'],
    'Silver Ring': ['iron_nugget.png'],
    'Enchanted Bracelet': ['lead.png'],
    'Jade Necklace': ['emerald.png'],
    'Sapphire Earrings': ['diamond.png'],
    'Ring of Power': ['gold_nugget.png'],
    'Mana Bracers': ['dark_fantasy_metal_claw_glove.png', 'chainmail_boots.png'],
    'Amulet of Vitality': ['19_hand_of_salvation.png', '14_dragonfear_ward_totem.png', 'totem_of_undying.png'],
    'Shadow Earrings': ['ender_pearl.png'],
    'Ring of the Monarch': ['gold_nugget.png'],
    'Bracelet of Time': ['clock.png'],
    'Heart of the Dragon': ['01_pulsating_elder_wyrm_heart.png', 'redstone_dust.png'],
    'Eyes of Eternity': ['05_auric_dragon_iris_gem.png', 'ender_eye.png'],
    "Absolute Being's Ring": ['gold_nugget.png'],
    'Infinity Band': ['lead.png'],
    'World Tear Pendant': ['05_auric_dragon_iris_gem.png', 'ghast_tear.png'],
    'Void Essence': ['17_bone_wyrm_soulflame_wisp.png', 'ender_pearl.png'],

    'Health Potion': ['inventory-health-potion.png', 'potion_bottle_drinkable.png'],
    'Mana Potion': ['inventory-mana-potion.png', 'potion_bottle_drinkable.png'],
    'Bread': ['bread.png'],
    'Water Flask': ['potion_bottle_empty.png'],
    'Greater Health Potion': ['inventory-health-potion.png', 'potion_bottle_drinkable.png'],
    'Elixir of Strength': ['10_boiling_draconic_ichor_phial.png', 'inventory-health-potion.png', 'potion_bottle_drinkable.png'],
    'Mana Crystal': ['dark_fantasy_rune_stone_blue_water_06.png', 'diamond.png'],
    'Stamina Tonic': ['inventory-stamina-potion.png', 'potion_bottle_drinkable.png'],
    'Full Recovery Potion': ['inventory-health-potion.png', 'potion_bottle_drinkable.png'],
    'Buff Scroll': ['dark_fantasy_scroll_purple_magic_06.png', 'paper.png'],
    'Stat Reset Ticket': ['dark_fantasy_scroll_blank_01.png', 'paper.png'],
    'XP Boost (1hr)': ['inventory-stamina-potion.png', 'experience_bottle.png'],
    'Instant Dungeon Key': ['ender_eye.png'],
    'Skill Book': ['dark_fantasy_spellbook_purple_gem_05.png', 'book_enchanted.png'],
    'Awakening Stone': ['dark_fantasy_rune_stone_purple_h_08.png', 'emerald.png'],
    'Miracle Elixir': ['inventory-health-potion.png', 'potion_bottle_drinkable.png'],
    'Shadow Extract': ['17_bone_wyrm_soulflame_wisp.png', 'ender_pearl.png'],
    'Dimensional Rift Key': ['dark_fantasy_rune_stone_purple_c_04.png', 'ender_eye.png'],
    'Job Change Stone': ['dark_fantasy_rune_stone_orange_rune_05.png', 'diamond.png'],
    "Monarch's Blessing": ['10_aura_of_fortitude.png', 'magic-arcane.png', 'nether_star.png'],
    "Ice Monarch's blessing": ['dark_fantasy_scroll_frost_snowflake_04.png', 'magic-ice.png', 'snowball.png'],
    'Hourglass of Rebirth': ['clock.png']
};

const packs = ['items3', 'items2', 'items'];
const normalizedMappings = Object.fromEntries(
    Object.entries(ITEM_ARTWORK).map(([name, candidates]) => [name.toLowerCase(), candidates])
);
const fallbackCandidates = {
    weapon: ['dark_fantasy_scimitar.png', 'equipment-sword.png', 'iron_sword.png'],
    armor: ['iron_chestplate.png'],
    accessory: ['emerald.png'],
    consumable: ['inventory-mana-potion.png', 'potion_bottle_drinkable.png']
};

export function resolveItemArtwork(item, assets) {
    const name = (item.name || '').trim().toLowerCase().replaceAll('’', "'");
    const candidates = normalizedMappings[name] || fallbackCandidates[item.type?.toLowerCase()] || ['nether_star.png'];
    for (const pack of packs) {
        for (const filename of candidates) {
            const key = `../../assets/${pack}/${filename}`;
            if (assets[key]) return { src: assets[key], pixelated: pack === 'items' };
        }
    }
    return null;
}
