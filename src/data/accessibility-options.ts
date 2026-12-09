interface ColourOption {
  id: string;
  label: string;
  background: string;
  foreground: string;
}

interface FontOption {
  id: string;
  label: string;
  family?: string;
}

export const defaultColourId = 'brand';
export const defaultFontId = 'default';

export const colourGroups: { label: string; options: ColourOption[] }[] = [
  {
    label: 'Dark',
    options: [
      { id: 'brand', label: 'Brand colours', background: '#000000', foreground: '#FFFFFF' },
      {
        id: 'black-yellow',
        label: 'Yellow on black',
        background: '#000000',
        foreground: '#FFEB30',
      },
      { id: 'forest', label: 'White on green', background: '#00580D', foreground: '#FFFFFF' },
      { id: 'blue-white', label: 'White on blue', background: '#1700FF', foreground: '#FFFFFF' },
      { id: 'rust', label: 'White on rust', background: '#B63200', foreground: '#FFFFFF' },
      { id: 'blue-yellow', label: 'Yellow on blue', background: '#1700D5', foreground: '#FFEB30' },
      { id: 'slate', label: 'Light grey on slate', background: '#32383C', foreground: '#C7CDD0' },
      { id: 'charcoal', label: 'White on charcoal', background: '#484848', foreground: '#FFFFFF' },
      { id: 'purple', label: 'White on purple', background: '#8A187F', foreground: '#FFFFFF' },
      { id: 'maroon', label: 'White on maroon', background: '#7B1717', foreground: '#FFFFFF' },
    ],
  },
  {
    label: 'Light',
    options: [
      {
        id: 'parchment',
        label: 'Dark brown on parchment',
        background: '#F2EDD9',
        foreground: '#231E16',
      },
      { id: 'silver', label: 'Dark grey on silver', background: '#C8CED1', foreground: '#2F393F' },
      { id: 'cream', label: 'Black on cream', background: '#FFE9BD', foreground: '#000000' },
      {
        id: 'yellow-black',
        label: 'Black on yellow',
        background: '#FFEB30',
        foreground: '#000000',
      },
      { id: 'yellow-blue', label: 'Blue on yellow', background: '#FFEB30', foreground: '#1700D5' },
      { id: 'white-red', label: 'Red on white', background: '#FFFFFF', foreground: '#BA2028' },
      { id: 'white-brown', label: 'Brown on white', background: '#FFFFFF', foreground: '#8A4E04' },
      { id: 'white-green', label: 'Green on white', background: '#FFFFFF', foreground: '#006919' },
      { id: 'white-blue', label: 'Blue on white', background: '#FFFFFF', foreground: '#1800DF' },
      { id: 'white-black', label: 'Black on white', background: '#FFFFFF', foreground: '#000000' },
    ],
  },
];

export const fontOptions: FontOption[] = [
  { id: 'default', label: 'Default font' },
  { id: 'dm-sans', label: 'DM Sans', family: "'DM Sans', system-ui, sans-serif" },
  { id: 'sora', label: 'Sora', family: "'Sora', system-ui, sans-serif" },
  { id: 'arial', label: 'Arial', family: 'Arial, sans-serif' },
  { id: 'verdana', label: 'Verdana', family: 'Verdana, sans-serif' },
  { id: 'georgia', label: 'Georgia', family: 'Georgia, serif' },
  { id: 'tahoma', label: 'Tahoma', family: 'Tahoma, sans-serif' },
  { id: 'trebuchet', label: 'Trebuchet MS', family: "'Trebuchet MS', sans-serif" },
  { id: 'comic-sans', label: 'Comic Sans MS', family: "'Comic Sans MS', cursive" },
];

export const textScales = [0.8, 0.9, 1, 1.1, 1.25, 1.45, 1.65, 1.85, 2];
export const readingSteps = [-1, 0, 1, 2, 3] as const;
