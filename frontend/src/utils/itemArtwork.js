// Candidate filenames are searched by pack priority, then by suitability.
// Keeping this mapping by name also gives existing inventory items their artwork.
export const ITEM_ARTWORK = {
    'Iron Dagger': ['dark_fantasy_emerald_dagger.png', 'iron_sword.png'],
    'Wooden Staff': ['bone_wand.png', 'dark_fantasy_blue_crystal_staff.png', 'stick.png'],
    'Short Sword': ['dark_fantasy_scimitar.png', 'equipment-sword.png', 'iron_sword.png'],
    'Training Bow': ['02_elven_thornwood_shortbow.png', 'dark_fantasy_recurve_bow_quiver.png', 'equipment-bow.png', 'bow.png'],
    'Steel Blade': ['dark_fantasy_katana_with_sheath.png', 'equipment-sword.png', 'iron_sword.png'],
    "Mage's Staff": ['dark_fantasy_purple_gem_staff.png', 'magic-arcane.png', 'blaze_rod.png'],
    "Hunter's Longbow": ['01_dragonbone_greatbow.png', 'dark_fantasy_recurve_bow_quiver.png', 'equipment-bow.png', 'bow.png'],
    'Battle Axe': ['dark_fantasy_double_axe.png', 'equipment-axe.png', 'iron_axe.png'],
    'Crimson Edge': ['ruby_spiked_sword.png', 'equipment-sword.png', 'gold_sword.png'],
    'Arcane Scepter': ['dark_fantasy_purple_gem_staff.png', 'magic-arcane.png', 'blaze_rod.png'],
    'Shadow Bow': ['dark_fantasy_heavy_crossbow.png', 'equipment-bow.png', 'bow.png'],
    'Frost Hammer': ['dark_fantasy_war_hammer.png', 'equipment-hammer.png', 'iron_axe.png'],
    'Demon Fang': ['vampiric_fang.png', 'necromantic_dagger.png', '06_wyvern_curved_fang.png', 'iron_sword.png'],
    'Staff of the Ancients': ['dark_fantasy_blue_crystal_staff.png', 'magic-arcane.png', 'blaze_rod.png'],
    'Moonlight Arrows': ['15_hoarfrost_crystal_bolt.png', '13_bodkin_broadhead_quiver.png', 'arrow.png'],
    "Titan's Maul": ['dark_fantasy_war_hammer.png', 'equipment-hammer.png', 'iron_axe.png'],
    "Sovereign's Wrath": ['skull_rune_sword.png', 'equipment-sword.png', 'diamond_sword.png'],
    'World Tree Staff': ['dark_fantasy_purple_gem_staff.png', 'world-tree.png', 'blaze_rod.png'],
    'Void Reaper': ['dark_fantasy_primitive_scythe.png', 'equipment-sword.png', 'diamond_hoe.png'],
    'Dragon Slayer': ['ruby_spiked_sword.png', '13_dragonslayer_lance_tip.png', 'diamond_sword.png'],

    'Leather Vest': ['rusted_breastplate.png', 'leather_chestplate.png'],
    'Cloth Robe': ['11_saintly_shroud.png', 'leather_chestplate.png'],
    'Iron Helmet': ['iron_helmet.png'],
    'Worn Boots': ['iron_sabatons.png', 'leather_boots.png'],
    "Knight's Plate": ['heavy_chestplate.png', 'iron_chestplate.png'],
    'Mage Robes': ['shadow_cloak.png', 'leather_chestplate.png'],
    'Steel Greaves': ['steel_greaves.png', 'iron_leggings.png'],
    "Hunter's Cloak": ['ranger_hood.png', 'shadow_cloak.png', 'leather_chestplate.png'],
    'Dragonscale Mail': ['scale_gauntlets.png', 'heavy_chestplate.png', '02_smoldering_reverse_scale.png', 'chainmail_chestplate.png'],
    'Shadowweave Robes': ['shadow_cloak.png', 'leather_chestplate.png'],
    'Titanium Armor': ['heavy_chestplate.png', 'iron_chestplate.png'],
    'Phoenix Mantle': ['11_saintly_shroud.png', 'shadow_cloak.png', 'leather_chestplate.png'],
    'Immortal Plate': ['heavy_chestplate.png', 'diamond_chestplate.png'],
    'Astral Vestments': ['11_saintly_shroud.png', 'diamond_chestplate.png'],
    'Demon Lord Armor': ['spiked_pauldron.png', 'heavy_chestplate.png', 'chainmail_chestplate.png'],
    'Celestial Garb': ['11_saintly_shroud.png', 'gold_chestplate.png'],
    "Monarch's Regalia": ['undead_crown.png', 'gold_chestplate.png'],
    'Eternal Night Armor': ['heavy_chestplate.png', 'shadow_cloak.png', 'diamond_chestplate.png'],
    'Divine Protection': ['06_divine_bulwark.png', 'combat-block.png', 'diamond_chestplate.png'],
    'World Breaker Plate': ['heavy_chestplate.png', 'diamond_chestplate.png'],

    'Simple Ring': ['10_ring_of_finesse.png', 'gold_nugget.png'],
    'Leather Band': ['10_ring_of_finesse.png', 'lead.png'],
    'Bronze Amulet': ['13_sun_medallion.png', 'bone_pendant.png', 'gold_ingot.png'],
    'Glass Earring': ['soul_gem_earring.png', 'quartz.png'],
    'Silver Ring': ['11_ring_of_intellect.png', 'iron_nugget.png'],
    'Enchanted Bracelet': ['12_ring_of_vitality.png', 'lead.png'],
    'Jade Necklace': ['16_pendant_of_mana_flow.png', 'emerald.png'],
    'Sapphire Earrings': ['soul_gem_earring.png', 'sapphire.png', 'diamond.png'],
    'Ring of Power': ['09_ring_of_brawn.png', 'gold_nugget.png'],
    'Mana Bracers': ['dark_fantasy_metal_claw_glove.png', 'chainmail_boots.png'],
    'Amulet of Vitality': ['bloodstone_amulet.png', '14_dragonfear_ward_totem.png', 'totem_of_undying.png'],
    'Shadow Earrings': ['soul_gem_earring.png', 'ender_pearl.png'],
    'Ring of the Monarch': ['skull_signet_ring.png', 'gold_nugget.png'],
    'Bracelet of Time': ['clock.png'],
    'Heart of the Dragon': ['01_pulsating_elder_wyrm_heart.png', 'redstone_dust.png'],
    'Eyes of Eternity': ['demon_eye_pendant.png', '05_auric_dragon_iris_gem.png', 'ender_eye.png'],
    "Absolute Being's Ring": ['11_ring_of_intellect.png', 'skull_signet_ring.png', 'gold_nugget.png'],
    'Infinity Band': ['12_ring_of_vitality.png', 'lead.png'],
    'World Tear Pendant': ['shadow_talisman.png', 'banshee_tear.png', '05_auric_dragon_iris_gem.png', 'ghast_tear.png'],
    'Void Essence': ['banshee_tear.png', '17_bone_wyrm_soulflame_wisp.png', 'ender_pearl.png'],

    'Health Potion': ['inventory-health-potion.png', 'potion_bottle_drinkable.png'],
    'Mana Potion': ['07_holy_water_phial.png', 'inventory-mana-potion.png', 'potion_bottle_drinkable.png'],
    'Bread': ['06_black_bread.png', 'bread.png'],
    'Water Flask': ['11_leather_waterskin.png', 'potion_bottle_empty.png'],
    'Greater Health Potion': ['inventory-health-potion.png', 'potion_bottle_drinkable.png'],
    'Elixir of Strength': ['10_boiling_draconic_ichor_phial.png', 'inventory-health-potion.png', 'potion_bottle_drinkable.png'],
    'Mana Crystal': ['purple_crystal.png', 'dark_fantasy_rune_stone_blue_water_06.png', 'diamond.png'],
    'Stamina Tonic': ['inventory-stamina-potion.png', 'potion_bottle_drinkable.png'],
    'Full Recovery Potion': ['inventory-health-potion.png', 'potion_bottle_drinkable.png'],
    'Buff Scroll': ['10_vow_scroll.png', 'dark_fantasy_scroll_purple_magic_06.png', 'paper.png'],
    'Stat Reset Ticket': ['10_vow_scroll.png', 'dark_fantasy_scroll_blank_01.png', 'paper.png'],
    'XP Boost (1hr)': ['inventory-stamina-potion.png', 'experience_bottle.png'],
    'Instant Dungeon Key': ['crypt_key.png', 'iron_key.png', 'ender_eye.png'],
    'Skill Book': ['08_illuminated_gospel.png', 'stitched_flesh_tome.png', 'dark_fantasy_spellbook_purple_gem_05.png', 'book_enchanted.png'],
    'Awakening Stone': ['purple_crystal.png', 'dark_fantasy_rune_stone_purple_h_08.png', 'emerald.png'],
    'Miracle Elixir': ['07_holy_water_phial.png', 'inventory-health-potion.png', 'potion_bottle_drinkable.png'],
    'Shadow Extract': ['soul_jar.png', '17_bone_wyrm_soulflame_wisp.png', 'ender_pearl.png'],
    'Dimensional Rift Key': ['golden_magic_key.png', 'dark_fantasy_rune_stone_purple_c_04.png', 'ender_eye.png'],
    'Job Change Stone': ['necromancer_seal.png', 'dark_fantasy_rune_stone_orange_rune_05.png', 'diamond.png'],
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
    armor: ['heavy_chestplate.png', 'iron_chestplate.png'],
    accessory: ['16_pendant_of_mana_flow.png', 'emerald.png'],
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
