// The star drawn on licence cards.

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
