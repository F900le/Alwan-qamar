// What is on each page, and which crayon the example uses for every colour of the model. '-' = stays white (no crayon needed)
// drop = colours that make no area of their own (blush, stripes) · spot = printed already (a nose) · h = height on the page
export const NAMES = ['red', 'orange', 'yellow', 'lime', 'green', 'sky', 'blue', 'purple', 'pink', 'brown', 'skin', 'gray', 'black'];
export const CRAYONS = ['#FF4D5E', '#FF963C', '#FFD02E', '#A6DB4C', '#3DB45C', '#7FD6FF', '#3F8EF7', '#A070F5', '#FF86BC', '#A5673F', '#FFD2AA', '#B5B0C2', '#3A3440'];
const fig = (n, o = {}) => ({ n, rig: 1, ...o }), T = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), BL = '#FF9AA8';
// the thing beside it, standing on the grass
const FOOD = {
  carrot: [{ n: 'carrot', cx: 990, cy: 610, h: 260, rz: -.35 }, { '#FF8A3C': 'orange', '#6CC04F': 'green' }, ['#E06F22']], honey: [{ n: 'honey', cx: 985, cy: 620, h: 230 }, { '#E8963C': 'orange', '#FFC94D': 'yellow', '#FFF3D0': 'skin' }, ['#FF7F8F']], bone: [{ n: 'bone', cx: 985, cy: 640, h: 190, rz: .5, w: 300 }, { '#FFF8EA': 'skin' }], grass: [{ n: 'grass', cx: 985, cy: 610, h: 250 }, { '#8AD867': 'lime', '#6CC04F': 'green', '#FF8FB8': 'pink' }, ['#7CCB5B']],
  meat: [{ n: 'meat', cx: 985, cy: 620, h: 230, w: 300 }, { '#C8683E': 'brown', '#FFF8EA': 'skin' }, ['#E39A6C']], apple: [{ n: 'apple', cx: 985, cy: 610, h: 240 }, { '#F2464B': 'red', '#7A4A2A': 'brown', '#6CC04F': 'green' }, ['#FFB9B0']], banana: [{ n: 'banana', cx: 985, cy: 620, h: 220, w: 300 }, { '#FFDB4D': 'yellow', '#C99A3A': 'brown' }, ['#8A6A2A']], bread: [{ n: 'bread', cx: 985, cy: 625, h: 200, w: 300 }, { '#E3A55A': 'brown', '#F0BE7C': 'skin' }, ['#FFE1AE']],
  corn: [{ n: 'corn', cx: 985, cy: 600, h: 270 }, { '#FFDE5E': 'yellow', '#6CC04F': 'green' }, ['#FFD23F', '#7CC95A']], leaf: [{ n: 'leaf', cx: 985, cy: 610, h: 260, rz: -.5 }, { '#6CC04F': 'green' }, ['#A6E08A', '#5FA345']], bamboo: [{ n: 'bamboo', cx: 980, cy: 590, h: 290 }, { '#7CC95A': 'green', '#6CC04F': 'lime' }, ['#8FD66B', '#5FB24B']], fish: [{ n: 'fish', cx: 985, cy: 625, h: 200, w: 290, tint: T('#FFB05A') }, { '#FFB05A': 'orange' }, ['#FFFFFF', '#FFF3DC']],
  mushroom: [{ n: 'mushroom', cx: 985, cy: 610, h: 230 }, { '#FFF4E2': 'skin', '#FFE3D3': 'skin', '#FF6F7D': 'red', '#FFFFFF': '-' }], rose: [{ n: 'rose', cx: 985, cy: 590, h: 300 }, { '#63BD5B': 'green', '#FF6F9F': 'red', '#FFD84D': 'yellow' }, ['#FF8DB4', '#4FA94D']] };
const P = (id, voice, n, map, food, o = {}) => ({ id, voice, items: [fig(n, o.fig)].concat(food ? [FOOD[food][0]] : []), map: { ...(food ? FOOD[food][1] : {}), ...map }, drop: [BL].concat(o.drop || [], food ? FOOD[food][2] || [] : []), spot: o.spot || [], ...(o.join ? { join: o.join } : {}), ...(o.min ? { min: o.min } : {}), ...(o.cut ? { cut: o.cut } : {}), ...(o.thin ? { thin: o.thin } : {}), ...(o.swap ? { swap: o.swap } : {}) });
export const PAGES = [
  P('cat', 'n_cat', 'lulu', { '#F9A857': 'orange', '#FFF3E0': 'skin', '#FFADB9': 'pink', '#FF5C9E': 'red' }, 'fish', { drop: ['#E07F30', '#E63F85'], spot: ['#F0728C'], cut: { '#FFADB9': 10 } }),
  P('rabbit', 'n_rabbit', 'rabbit', { '#F6EDE6': 'gray', '#FFB3BE': 'pink', '#FFFDF8': 'skin' }, 'carrot', { spot: ['#F77E98'] }),
  P('lion', 'n_lion', 'lion', { '#FBC65A': 'yellow', '#D9762B': 'orange', '#FFF0CC': 'skin' }, 'meat', { spot: ['#8A4A32'] }),
  P('duck', 'n_duck', 'duck', { '#FFD84D': 'yellow', '#FF9A3C': 'orange', '#FFC933': 'yellow', '#FFF1B8': 'skin' }, 'bread', { drop: ['#F57F2A'] }),
  P('elephant', 'n_elephant', 'elephant', { '#A9BEE0': 'sky', '#FFC4CF': 'pink', '#CAD9F2': 'skin' }, 'apple'),
  P('dog', 'n_dog', 'dog', { '#F0CB97': 'skin', '#A86B3C': 'brown', '#FFFDF8': '-' }, 'bone', { spot: ['#3A3440'] }),
  P('frog', 'n_frog', 'frog', { '#7CCB5B': 'green', '#E8F7C4': 'lime' }, 'rose', { drop: ['#FF9A8C', '#4E8F35'] }),
  P('bear', 'n_bear', 'bear', { '#B9804F': 'brown', '#F3D9B4': 'skin' }, 'honey', { drop: ['#A66E40'], spot: ['#5A3A28'] }),
  P('penguin', 'n_penguin', 'penguin', { '#46587F': 'blue', '#3B4B6E': 'blue', '#FF9A3C': 'orange', '#FFFDF8': '-' }, 'fish', { drop: ['#F57F2A'] }),
  P('monkey', 'n_monkey', 'monkey', { '#9C6640': 'brown', '#F2CFA4': 'skin' }, 'banana', { drop: ['#7A4A30'] }),
  P('girl', 'n_qamar', 'girl', {}, null),
  P('giraffe', 'n_giraffe', 'giraffe', { '#FFD375': 'yellow', '#A8673A': 'brown', '#FFF0CC': 'skin' }, 'leaf', { drop: ['#C98342'] }),
  P('butterfly', 'h_fly', 'butterfly_body', {}, null),
  P('unicorn', 'n_unicorn', 'unicorn', { '#FFFBFF': 'skin', '#FFC0DC': 'pink', '#FFD75E': 'yellow', '#FFE3EF': 'pink', '#FF7F9F': 'red', '#FFB25E': 'orange', '#FFE16B': 'yellow', '#8FE08A': 'lime', '#7CC8FF': 'sky', '#B79BFF': 'purple', '#FFF0F8': 'pink' }, 'rose', { drop: ['#F0B93A', '#E9A8C4', '#FF9AC0', '#FFB3BE'], cut: { '#FFE3EF': 16 }, swap: [[0, '#FFC0DC', '#FFFBFF'], [0, '#FFF0F8', '#FFFBFF']] }),
  P('cow', 'n_cow', 'cow', { '#FFFDF8': '-', '#6B4A3A': 'brown', '#F2DCA8': 'yellow', '#FFC2C2': 'pink', '#FFE9DC': 'skin' }, 'grass', { spot: ['#D9808A'], cut: { '#FFC2C2': 20, '#FFE9DC': 20 }, swap: [[0, '#FFE9DC', '#FFFDF8']] }),
  P('rocket', 'h_rocket', 'rocket', {}, null),
  P('fox', 'n_fox', 'fox', { '#F58A42': 'orange', '#5B3A2E': 'black', '#FFE3CC': 'skin', '#FFF4E4': 'skin' }, 'corn', { spot: ['#3A3440'] }),
  P('sheep', 'n_sheep', 'sheep', { '#FFF9EC': 'pink', '#F6D3B8': 'skin', '#8B6B5A': 'brown' }, 'grass', { spot: ['#C98A7A'] }),
  P('dino', 'n_dino', 'dino', { '#7ED0A6': 'green', '#FFB054': 'orange', '#FFF3C9': 'yellow' }, 'leaf', { drop: ['#4C9A74', '#FF9A8C'] }),
  P('horse', 'n_horse', 'horse', { '#C58455': 'brown', '#5A3B2C': 'black', '#EBC49C': 'skin' }, 'apple', { drop: ['#A0694A'] }),
  P('panda', 'n_panda', 'panda', { '#FFFDF8': '-', '#3A3440': 'black' }, 'bamboo'),
  P('camel', 'n_camel', 'camel', { '#E3B47A': 'orange', '#A97745': 'brown', '#F8E2C0': 'skin' }, 'grass', { drop: ['#CF9A5C'] }),
  P('flower', 'h_flower', 'rose', {}, null),
];
const set = (id, o) => Object.assign(PAGES.find(p => p.id === id), o);
set('girl', { items: [fig('girl'), { n: 'hair_long', on: 0, tint: T('#8A5A3A') }, { n: 'dress_bell', on: 0, tint: T('#FF86B8') }, { n: 'shoes', on: 0 }, { n: 'heartlet', cx: 900, cy: 590, h: 150, all: 'red' }, { n: 'starlet', cx: 1075, cy: 640, h: 150, all: 'yellow' }], map: { '#FCD5B8': 'skin', '#8A5A3A': 'brown', '#FF86B8': 'pink', '#FF5C8A': 'red', '#FFFDF8': '-' }, drop: ['#F6B99A', '#FF9C9C', '#FFFFFF', '#FFE27A'] });
set('butterfly', { items: [{ n: 'butterfly_wing', x: 430, y: 420, s: 600, tint: T('#B48CFF') }, { n: 'butterfly_wing', x: 390, y: 420, s: 600, mx: 1, tint: T('#B48CFF') }, { n: 'butterfly_body', x: 410, y: 460, s: 560, z: .4 }, { n: 'flower', cx: 940, cy: 610, h: 290, tint: T('#FF8FB8') }, { n: 'flower', cx: 1090, cy: 660, h: 210, tint: T('#FF8FB8') }], map: { '#B48CFF': 'purple', '#FFE27A': 'yellow', '#6A4A7C': 'black', '#FF8FB8': 'pink', '#FFD84D': 'yellow', '#5FB24B': 'green' }, drop: ['#FFFFFF', '#7C5A90', '#7CC95A'] });
set('rocket', { items: [{ n: 'rocket', cx: 410, cy: 395, h: 720 }, { n: 'starlet', cx: 900, cy: 520, h: 150, all: 'yellow' }, { n: 'starlet', cx: 1070, cy: 690, h: 130, all: 'yellow' }, { n: 'starlet', cx: 830, cy: 720, h: 90, all: 'yellow' }], map: { '#FFFFFF': '-', '#FF5C6C': 'red', '#8895B3': 'gray', '#FFC93C': 'yellow', '#7CC8FF': 'sky' }, noHill: 1 });
set('flower', { items: [{ n: 'rose', cx: 330, cy: 400, h: 740 }, { n: 'butterfly_wing', x: 985, y: 610, s: 210, tint: T('#7CC8FF') }, { n: 'butterfly_wing', x: 965, y: 610, s: 210, mx: 1, tint: T('#7CC8FF') }, { n: 'butterfly_body', x: 975, y: 625, s: 200, z: .4 }], map: { '#63BD5B': 'green', '#FF6F9F': 'red', '#FF8DB4': 'pink', '#FFD84D': 'yellow', '#7CC8FF': 'sky', '#FFE27A': 'yellow', '#6A4A7C': 'black' }, drop: ['#4FA94D', '#FFFFFF', '#7C5A90'] });
