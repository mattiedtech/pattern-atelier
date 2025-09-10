import './style.css'

type Shape = 'circle' | 'square' | 'diamond'; //String literal union

type State = {
shape: Shape;
rows: number;
cols: number;
size: number;
spacing: number;
rotationVariance: number;
}

const state: State = {
    shape: 'circle',
    rows: 8,
    cols: 12,
    size: 18,
    spacing: 12,
    rotationVariance: 10,
}

type Theme = 'ink' | 'midnight' | 'forest' | 'rose';

const themeFill: Record<Theme, string> = {
    ink: '#222222',
    midnight: '#375369ff',
    forest: '#2e8b57',
    rose: '#ff007f',
};

type PresetName = 'aurora' | 'mythic' | 'rosewood';

type Preset = {
  shape: State['shape'];
  theme: Theme;
  rows: number;
  cols: number;
  size: number;
  spacing: number;
  rotationVariance: number;
};

const PRESETS: Record<PresetName, Preset> = {
  aurora:   { shape: 'circle',  theme: 'midnight', rows: 10, cols: 14, size: 14, spacing: 10, rotationVariance: 0 },
  mythic:   { shape: 'diamond', theme: 'forest',   rows: 8,  cols: 12, size: 20, spacing: 12, rotationVariance: 8 },
  rosewood: { shape: 'square',  theme: 'rose',     rows: 6,  cols: 10, size: 24, spacing: 16, rotationVariance: 4 },
};

const themeE1 = document.getElementById('theme') as HTMLScriptElement;
themeE1.value = state.theme;
themeE1.addEventListener('input', () => {
    state.theme = themeE1.value as Theme;
    render();
    console.log('theme ->', state.theme); //temporary
});

//Sanity check SVG support
const downloadBtn = document.getElementById('download') as HTMLButtonElement;

const presetEl = document.getElementById('preset') as HTMLSelectElement | null;
if (presetEl) {
  presetEl.addEventListener('input', () => {
    const name = presetEl.value as PresetName | 'none';
    if (name === 'none') return;
    const p = PRESETS[name as PresetName];

    // Apply preset to state
    state.shape = p.shape;
    state.theme = p.theme;
    state.rows = p.rows;
    state.cols = p.cols;
    state.size = p.size;
    state.spacing = p.spacing;
    state.rotationVariance = p.rotationVariance;

    // Reflect in the UI controls
    (document.getElementById('shape') as HTMLSelectElement).value = state.shape;
    (document.getElementById('theme') as HTMLSelectElement).value = state.theme;
    (document.getElementById('rows') as HTMLInputElement).value = String(state.rows);
    (document.getElementById('cols') as HTMLInputElement).value = String(state.cols);
    (document.getElementById('size') as HTMLInputElement).value = String(state.size);
    (document.getElementById('spacing') as HTMLInputElement).value = String(state.spacing);
    (document.getElementById('rotationVariance') as HTMLInputElement).value = String(state.rotationVariance);

    render();
  });
}

// Returns a stable number in [0, 1] based on row+col (no flicker across renders)
function cellNoise(row: number, col: number): number {
    const t = Math.sin((row + 1) * 9973 + (col + 1) *7919) * 43758.5453123;
    return t - Math.floor(t);
}

function render() {
  const preview = document.querySelector<HTMLDivElement>('#preview');
  if (!preview) return;

  const { rows, cols, size, spacing } = state;

  // Declare 'fill' BEFORE any SVG/loop uses it
  const fill = themeFill[state.theme];
  console.log('theme fill ->', state.theme, fill); 

  const width  = cols * size + (cols - 1) * spacing;
  const height = rows * size + (rows - 1) * spacing;
  const cellSize = size + spacing;

  const cells: string[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x  = col * cellSize;
      const y  = row * cellSize;
      const cx = x + size / 2;
      const cy = y + size / 2;
      const r  = size / 2;

      // angle (from your 4.4b)
      const base = state.shape === 'diamond' ? 45 : 0;
      const n = cellNoise(row, col);
      const variance = (n * 2 - 1) * state.rotationVariance;
      const angle = base + variance;

      let el = '';
      if (state.shape === 'circle') {
        el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" />`;
      } else {
        el = `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${fill}"
               transform="rotate(${angle} ${cx} ${cy})" />`;
      }
      cells.push(el);
    }
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="${width}" height="${height}"
         viewBox="0 0 ${width} ${height}">
      ${cells.join('')}
    </svg>
  `;
  preview.innerHTML = svg;

// Update status line (query locally to avoid scope issues)
const status = document.getElementById('status') as HTMLDivElement | null;
if (status) {
  const { rows, cols, size, spacing, theme } = state;
  const total = rows * cols;
  status.textContent =
    `${rows}\u00D7${cols} \u2022 ${total} shape${total !== 1 ? 's' : ''} ` +
    `\u2022 size ${size}px \u2022 spacing ${spacing}px \u2022 theme ${theme}`;
}

}

render();

// Wire shape control to state
const shapeE1 = document.getElementById('shape') as HTMLSelectElement;
shapeE1.value = state.shape;
shapeE1.addEventListener('input', () => {
    state.shape = shapeE1.value as typeof state.shape; 
    render();
    console.log('shape ->', state.shape);
});

const rowsE1 = document.getElementById('rows') as HTMLInputElement;
rowsE1.value = String(state.rows);

rowsE1.addEventListener('input', () => {
    state.rows = rowsE1.valueAsNumber;
    render();
    console.log('rows ->', state.rows);
});

const colsE1 = document.getElementById('cols') as HTMLInputElement;
colsE1.value = String(state.cols);

colsE1.addEventListener('input', () => {
    state.cols = colsE1.valueAsNumber;
    render();
    console.log('cols ->', state.cols);
});

const sizeE1 = document.getElementById('size') as HTMLInputElement;
sizeE1.value = String(state.size);

sizeE1.addEventListener('input', () => {
    state.size = sizeE1.valueAsNumber;
    render();
    console.log('size ->', state.size);
});

const spacingE1 = document.getElementById('spacing') as HTMLInputElement;
spacingE1.value = String(state.spacing);

spacingE1.addEventListener('input', () => {
    state.spacing = spacingE1.valueAsNumber;
    render();
    console.log('spacing ->', state.spacing);
});

const rotationE1 = document.getElementById('rotationVariance') as HTMLInputElement;
rotationE1.value = String(state.rotationVariance);

rotationE1.addEventListener('input', () => {
    state.rotationVariance = rotationE1.valueAsNumber;
    render();
    console.log('rotationVariance ->', state.rotationVariance);
});

downloadBtn.addEventListener('click', () => {
    const svgE1 = document.querySelector<SVGSVGElement>('#preview svg');
    if (!svgE1) {
        alert('No SVG to download yet.');
        return;
    }
    const svgMarkup = `<?xml version="1.0" encoding="UTF-8"?>\n` + svgE1.outerHTML;

    //Create a blob and object URL
    const blob = new Blob([svgMarkup], {type: 'image/svg+xml'});
    const url = URL.createObjectURL(blob);

    //Timestamped filename
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const filename = `pattern-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.svg`;

    //Trigger download via temporary <a>
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    a.remove();

    //Clean up
    URL.revokeObjectURL(url);
});