// The outlines that dots are poured into, and the star used on licence cards.

function fivePointStar() {
  const corners = Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 ? 25 : 52;
    const x = (50 + radius * Math.cos(angle)).toFixed(1);
    const y = (53 + radius * Math.sin(angle)).toFixed(1);
    return `${x} ${y}`;
  });
  return `M${corners.join('L')}Z`;
}

export const STAR_PATH = fivePointStar();

export const LANDLORD_SHAPES = {
  private: {
    id: 'person',
    width: 100,
    height: 104,
    path: 'M50 0a24 24 0 1 1 0 48a24 24 0 1 1 0-48ZM0 104V84Q0 54 32 54H68Q100 54 100 84V104Z',
  },
  investor: { id: 'house', width: 100, height: 92, path: 'M50 0L100 44H88V92H12V44H0Z' },
  religious: {
    id: 'arch',
    width: 90,
    height: 100,
    path: 'M0 100V48Q0 14 45 0Q90 14 90 48V100H62V66a17 17 0 0 0-34 0V100Z',
  },
  company: { id: 'tower', width: 66, height: 110, path: 'M0 110V20H30V0H66V110Z' },
  public: {
    id: 'civic',
    width: 100,
    height: 84,
    path: 'M50 0L100 26V34H0V26ZM8 40H24V68H8ZM42 40H58V68H42ZM76 40H92V68H76ZM0 74H100V84H0Z',
  },
  notStated: { id: 'circle', width: 100, height: 100, path: 'M0 50a50 50 0 1 0 100 0a50 50 0 1 0-100 0Z' },
};
