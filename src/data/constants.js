// Configurações gerais do jogo

const TILE = 16;
const WORLD_COLS = 16;
const WORLD_ROWS = 12;
const WORLD_W = TILE * WORLD_COLS;
const WORLD_H = TILE * WORLD_ROWS;

const COR_SOMBRA = 'rgba(16,16,40,0.30)';

const PLAYER_SPEED = 72; // pixels por segundo
const TRANSICAO_VELOCIDADE = PLAYER_SPEED * 2.5; // velocidade da rolagem entre salas

const SPRAY_HIT_HALF_WIDTH = 5;
const SPRAY_BLOCK_HALF_WIDTH = 2; // meia largura do jato ao testar obstáculos
const SPRAY_GROW_SPEED = 480;
const SPRAY_ARC_GROW_SPEED = 220; // o jato alto "flutua", então cresce mais devagar
const SPRAY_ARC_HEIGHT = 0.34; // altura do arco em relação à distância percorrida
const SPRAY_ARC_SIDE = 0.4; // mirando na vertical, o arco se curva para o lado (senão vira uma linha reta)

const EXTINGUISH_MS = 2000; // tempo de água contínua para apagar um foco de fogo
const EXTINGUISH_DECAY_RATE = 0.5; // velocidade com que o foco "reacende" sem água
const EXPLOSAO_MS = EXTINGUISH_MS; // tempo de agente errado contínuo até o foco explodir

const EXTINTOR_CAPACIDADE_S = 100; // segundos de jato "normal" (consumo 1) até esvaziar
const EXTINTOR_RECARGA_S = 10; // segundos parado no hidrante para encher o tanque de água
const HIDRANTE_ALCANCE = 20; // distância máxima, e de frente, para reabastecer no hidrante
