import React from 'react';
import awakeningImage from '../../../assets/Shadow Monarch’s Violet Awakening.png';
import './Modals.css';

function LevelUpModal({ data, onClose }) {
    const level = data.newLevel ?? data.level ?? data.user?.level;

    return (
        <div className="modal-overlay">
            <div className="modal-content level-up-modal" role="dialog" aria-modal="true" aria-labelledby="level-up-title">
                <img className="level-up-artwork" src={awakeningImage} alt="Sung Jinwoo awakening amid violet shadows" />
                <div className="level-up-copy">
                    <h2 id="level-up-title" className="level-up-title">LEVEL UP!</h2>

                    <div className="level-circle">
                        <span className="level-number">{level}</span>
                    </div>

                    <div className="stats-increase">
                        <h3>Rewards</h3>
                        <p className="points-hint">Attribute points are allocated automatically based on your quest activity.</p>
                    </div>

                    <div className="modal-actions">
                        <button className="btn btn-primary btn-lg" onClick={onClose}>
                            Accept Power
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LevelUpModal;
