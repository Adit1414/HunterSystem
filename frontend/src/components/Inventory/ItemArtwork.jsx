import React, { useEffect, useState } from 'react';
import { resolveItemArtwork } from '../../utils/itemArtwork';

const assets = import.meta.glob('../../../assets/{items3,items2,items}/*.png', {
    query: '?url',
    import: 'default'
});

// Normalize Vite's paths to the same keys used by the artwork resolver.
const artworkAssets = Object.fromEntries(Object.entries(assets).map(([path, url]) => [
    path.replace('../../../assets/', '../../assets/'), url
]));

export default function ItemArtwork({ item }) {
    const artwork = resolveItemArtwork(item, artworkAssets);
    const loadImage = artwork?.src;
    const [image, setImage] = useState(null);
    useEffect(() => {
        let cancelled = false;
        setImage(null);
        if (loadImage) loadImage().then(src => {
            if (!cancelled) setImage(src);
        }).catch(() => {
            // Keep the card usable if an asset cannot be loaded.
        });
        return () => { cancelled = true; };
    }, [loadImage]);
    if (!artwork) return null;
    return (
        <div className="inventory-item-artwork" aria-hidden="true">
            {image && <img
                src={image}
                alt=""
                loading="lazy"
                className={artwork.pixelated ? 'pixel-art' : undefined}
            />}
        </div>
    );
}
