// === script.js ===

// ESTADOS DO JOGO
const ESTADO_MENU = 0;
const ESTADO_JOGANDO = 1;
const ESTADO_GAME_OVER = 2;
const ESTADO_OPCOES = 3;
const ESTADO_CREDITOS = 4;

let estadoJogo = ESTADO_MENU;
let player;
let inimigos = [];
let paredes = [];
let espinhos = [];
let itens = [];

// Configurações
let config = {
    dificuldade: 'medio', // facil, medio, dificil
    musicaLigada: true
};

// Sistema de spawn
let tempoDeJogo = 0;
let waveAtual = 1;
let inimigosPorWave = 3;
let tempoEntreSpawns = 120; // 2 segundos
let tempoUltimoSpawn = 0;
let totalInimigosSpawnados = 0;
let tempoUltimoPoder = 0;
let poderAtual = 'balas';

// ✅ VERIFICAÇÃO DE CARREGAMENTO
function setup() {
    createCanvas(800, 600);
    textAlign(CENTER, CENTER);
    noStroke();

    // Verifica se as classes principais carregaram
    console.log("Player carregado:", typeof Player !== 'undefined');
    console.log("Inimigo carregado:", typeof Inimigo !== 'undefined');
    console.log("Ataques carregado:", typeof Ataques !== 'undefined');
}

function draw() {
    background(30);

    switch (estadoJogo) {
        case ESTADO_MENU:
            desenharMenu();
            break;
        case ESTADO_JOGANDO:
            desenharJogo();
            break;
        case ESTADO_GAME_OVER:
            desenharGameOver();
            break;
        case ESTADO_OPCOES:
            desenharOpcoes();
            break;
        case ESTADO_CREDITOS:
            desenharCreditos();
            break;
    }
}

function desenharMenu() {
    // Fundo
    background(20, 20, 50);

    // Título
    fill(255, 255, 0);
    textSize(48);
    text('PROBLEMA DE VISÃO', width / 2, 100);

    // Botões
    let yBase = 250;
    let espacamento = 70;

    criarBotao('INICIAR', width / 2, yBase, 200, 50, color(0, 150, 0));
    criarBotao('OPÇÕES', width / 2, yBase + espacamento, 200, 50, color(0, 100, 200));
    criarBotao('CRÉDITOS', width / 2, yBase + espacamento * 2, 200, 50, color(150, 0, 150));
    criarBotao('SAIR', width / 2, yBase + espacamento * 3, 200, 50, color(150, 0, 0));

    // Instruções
    fill(200);
    textSize(14);
    text('WASD - Mover | Setas - Atirar | E - Espadinha', width / 2, height - 30);
}

function desenharOpcoes() {
    background(20, 50, 20);

    // Título
    fill(255);
    textSize(36);
    text('OPÇÕES', width / 2, 80);

    // Dificuldade
    fill(255);
    textSize(24);
    text('DIFICULDADE', width / 2, 180);

    let dificuldades = ['FÁCIL', 'MÉDIO', 'DIFÍCIL'];
    let cores = [color(0, 200, 0), color(255, 165, 0), color(255, 0, 0)];

    for (let i = 0; i < dificuldades.length; i++) {
        let cor = (config.dificuldade === dificuldades[i].toLowerCase()) ? color(100, 255, 100) : cores[i];
        criarBotao(dificuldades[i], width / 2 - 150 + i * 150, 250, 120, 40, cor);
    }

    // Música
    fill(255);
    textSize(24);
    text('MÚSICA', width / 2, 350);

    let musicaTexto = config.musicaLigada ? 'LIGADA' : 'DESLIGADA';
    let musicaCor = config.musicaLigada ? color(0, 200, 0) : color(200, 0, 0);
    criarBotao(musicaTexto, width / 2, 400, 200, 40, musicaCor);

    // Botão Voltar
    criarBotao('VOLTAR', width / 2, 500, 200, 50, color(100, 100, 100));
}

function desenharCreditos() {
    background(50, 20, 50);

    // Título
    fill(255);
    textSize(36);
    text('CRÉDITOS', width / 2, 100);

    // Informações
    fill(200);
    textSize(24);
    text('PROJETO: PROBLEMA DE VISÃO\n', width / 2, 200);
    text('\nDESENVOLVEDOR: \n Luiz Felipe Gomes Nogueira \n  Thiago Guimarães\n', width / 2, 250);
    text('\nTECNOLOGIA: p5.js', width / 2, 300);
    text('VERSÃO: ME PERDI NAS CONTAS', width / 2, 350);

    // Agradecimentos
    fill(150);
    textSize(18);
    text('Obrigado por jogar!', width / 2, 450);

    // Botão Voltar
    criarBotao('VOLTAR', width / 2, 500, 200, 50, color(100, 100, 100));
}

function desenharJogo() {
    // Fundo do jogo
    background(0, 225, 0);

    // Atualiza spawn de inimigos
    atualizarSpawnInimigos();
    atualizarSpawnPoderes();


    // Desenha informações da wave
    fill(255);
    textSize(16);
    textAlign(LEFT);
    text('Wave: ' + waveAtual, 10, height - 40);
    text('Inimigos: ' + inimigos.length, 10, height - 20);
    textAlign(CENTER);

    // ... (resto do seu código de desenho permanece igual) ...

    // Desenha espinhos
    for (let espinho of espinhos) {
        espinho.display();
        espinho.update(player);
    }

    // Desenha paredes
    for (let parede of paredes) {
        parede.display();
    }

    // Desenha e verifica colisão com itens
    for (let i = itens.length - 1; i >= 0; i--) {
        itens[i].display();
        if (itens[i].coletar(player)) {
            itens.splice(i, 1);
        }
    }

    if (player && player.vida > 0) {
        player.update();

        // Atualiza balas do player (se não tem espadinha)
        if (!player.temEspadinha) {
            atualizarPlayerBalas(player, inimigos);
        }

        // Verifica colisão da espadinha com inimigos
        if (player.temEspadinha && player.espadinha) {
            for (let i = inimigos.length - 1; i >= 0; i--) {
                if (player.espadinha.checkColisao(inimigos[i])) {
                    console.log("⚔️ Espadinha acertou inimigo!");
                    inimigos[i].tomandoDano();
                    if (inimigos[i].vida <= 0) {
                        inimigos.splice(i, 1);
                    }
                }
            }
        }

        // Verifica colisão com paredes normais
        verificarColisaoParedes(player);

        for (let i = inimigos.length - 1; i >= 0; i--) {
            if (inimigos[i].vida <= 0) {
                inimigos.splice(i, 1);
            } else {
                inimigos[i].update(player);
                verificarColisaoParedes(inimigos[i]);
            }
        }
    } else if (player && player.vida <= 0) {
        estadoJogo = ESTADO_GAME_OVER;
    }
}

function desenharGameOver() {
    background(50, 0, 0);

    fill(255, 0, 0);
    textSize(48);
    text('GAME OVER', width / 2, height / 3);

    fill(255);
    textSize(24);
    text('Você foi derrotado!', width / 2, height / 2);

    criarBotao('TENTAR NOVAMENTE', width / 2, height * 2 / 3, 250, 50, color(150, 0, 0));
    criarBotao('VOLTAR AO MENU', width / 2, height * 2 / 3 + 70, 250, 50, color(100, 100, 100));
}

function criarBotao(texto, x, y, w, h, cor) {
    fill(cor);
    rect(x - w / 2, y - h / 2, w, h, 10);

    fill(255);
    textSize(18);
    text(texto, x, y);
}

function mousePressed() {
    let x = mouseX;
    let y = mouseY;

    if (estadoJogo === ESTADO_MENU) {
        if (botaoClicado(x, y, width / 2, 250, 200, 50)) {
            iniciarJogo();
        } else if (botaoClicado(x, y, width / 2, 320, 200, 50)) {
            estadoJogo = ESTADO_OPCOES;
        } else if (botaoClicado(x, y, width / 2, 390, 200, 50)) {
            estadoJogo = ESTADO_CREDITOS;
        } else if (botaoClicado(x, y, width / 2, 460, 200, 50)) {
            // Fechar jogo (funciona em alguns ambientes)
            console.log("Saindo do jogo...");
        }
    } else if (estadoJogo === ESTADO_OPCOES) {
        // Dificuldade
        if (botaoClicado(x, y, width / 2 - 150, 250, 120, 40)) {
            config.dificuldade = 'facil';
        } else if (botaoClicado(x, y, width / 2, 250, 120, 40)) {
            config.dificuldade = 'medio';
        } else if (botaoClicado(x, y, width / 2 + 150, 250, 120, 40)) {
            config.dificuldade = 'dificil';
        }
        // Música
        else if (botaoClicado(x, y, width / 2, 400, 200, 40)) {
            config.musicaLigada = !config.musicaLigada;
            console.log("Música: " + (config.musicaLigada ? "Ligada" : "Desligada"));
        }
        // Voltar
        else if (botaoClicado(x, y, width / 2, 500, 200, 50)) {
            estadoJogo = ESTADO_MENU;
        }
    } else if (estadoJogo === ESTADO_CREDITOS) {
        if (botaoClicado(x, y, width / 2, 500, 200, 50)) {
            estadoJogo = ESTADO_MENU;
        }
    } else if (estadoJogo === ESTADO_GAME_OVER) {
        if (botaoClicado(x, y, width / 2, height * 2 / 3, 250, 50)) {
            iniciarJogo();
        } else if (botaoClicado(x, y, width / 2, height * 2 / 3 + 70, 250, 50)) {
            estadoJogo = ESTADO_MENU;
        }
    }
}

function botaoClicado(x, y, btnX, btnY, btnW, btnH) {
    return x > btnX - btnW / 2 && x < btnX + btnW / 2 &&
        y > btnY - btnH / 2 && y < btnY + btnH / 2;
}

function iniciarJogo() {
    estadoJogo = ESTADO_JOGANDO;

    // Reinicia todas as variáveis do jogo
    player = new Player(width / 2, height / 2, 10, 10);
    inimigos = [];
    paredes = [];
    espinhos = [];
    itens = [];

    // Reinicia variáveis de spawn
    tempoDeJogo = 0;
    waveAtual = 1;
    totalInimigosSpawnados = 0;
    tempoUltimoSpawn = 0;
    tempoUltimoPoder = 0;
    poderAtual = 'balas';

    // Define número de inimigos baseado na dificuldade
    if (config.dificuldade === 'facil') {
        inimigosPorWave = 2;
        tempoEntreSpawns = 180;
    } else if (config.dificuldade === 'medio') {
        inimigosPorWave = 3;
        tempoEntreSpawns = 120;
    } else if (config.dificuldade === 'dificil') {
        inimigosPorWave = 4;
        tempoEntreSpawns = 90;
    }

    // Spawn inicial de inimigos
    for (let i = 0; i < inimigosPorWave; i++) {
        spawnInimigo();
    }

    // Spawn do primeiro poder
    spawnPoder();

    // Cria as paredes e espinhos
    criarParedes();
    criarParedesEspinhos();

    console.log("🎮 Jogo iniciado! Dificuldade: " + config.dificuldade);
    console.log("🌊 Wave: " + waveAtual);
}
// ... (mantenha as funções criarParedesEspinhos, criarParedes, verificarColisaoParedes, corrigirPosicao)
function criarParedesEspinhos() {
    for (let i = 0; i < 6; i++) {
        espinhos.push(new Espinhos(random(width), random(height), 200, 20));
        espinhos.push(new Espinhos(random(width), random(height), 20, 200));
    }
    console.log(`${espinhos.length} espinhos criados!`);
}

function criarParedes() {
    // Parede superior
    paredes.push(new Parede(0, 0, width, 20));
    for (let i = 0; i < 6; i++) {
        paredes.push(new Parede(random(width), random(height), 200, 20));
        paredes.push(new Parede(random(width), random(height), 200, 20));
    }
    console.log(`${paredes.length} paredes criadas!`);
}

function verificarColisaoParedes(obj) {
    for (let parede of paredes) {
        if (parede.checkColisao(obj)) {
            corrigirPosicao(obj, parede);
        }
    }
}

function corrigirPosicao(obj, parede) {
    let objCenterX = obj.x + obj.w / 2;
    let objCenterY = obj.y + obj.h / 2;
    let paredeCenterX = parede.x + parede.w / 2;
    let paredeCenterY = parede.y + parede.h / 2;

    let dx = objCenterX - paredeCenterX;
    let dy = objCenterY - paredeCenterY;

    let minDistX = obj.w / 2 + parede.w / 2;
    let minDistY = obj.h / 2 + parede.h / 2;

    let overlapX = minDistX - abs(dx);
    let overlapY = minDistY - abs(dy);

    if (overlapX < overlapY) {
        if (dx > 0) {
            obj.x = parede.x + parede.w;
        } else {
            obj.x = parede.x - obj.w;
        }
    } else {
        if (dy > 0) {
            obj.y = parede.y + parede.h;
        } else {
            obj.y = parede.y - obj.h;
        }
    }
}
function playerAtirando(player, direcao) {
    // Só atira se estiver no estado JOGANDO e não tiver espadinha
    if (estadoJogo !== ESTADO_JOGANDO) return;

    if (player.podeatirar && !player.temEspadinha) {
        let balaX = player.x + player.w / 2;
        let balaY = player.y + player.h / 2;
        player.balas.push(new Ataques(balaX, balaY, direcao));
        player.podeatirar = false;
        player.tempodeataque = 15;
        console.log("🔫 Tiro disparado!");
    }
}

function atualizarPlayerBalas(player, inimigos) {
    for (let i = player.balas.length - 1; i >= 0; i--) {
        player.balas[i].update();

        for (let j = inimigos.length - 1; j >= 0; j--) {
            if (player.balas[i].checkColisao(inimigos[j])) {
                inimigos[j].tomandoDano();
                player.balas[i].active = false;
                if (inimigos[j].vida <= 0) {
                    inimigos.splice(j, 1);
                }
                break;
            }
        }

        if (!player.balas[i].active) {
            player.balas.splice(i, 1);
        }
    }
}

// Função keyPressed para o menu e jogo
function keyPressed() {
    // Só processa teclas de jogo se estiver no estado JOGANDO
    if (estadoJogo === ESTADO_JOGANDO) {
        if (!player.temEspadinha) {
            if (keyCode === UP_ARROW) {
                playerAtirando(player, 'up');
            } else if (keyCode === DOWN_ARROW) {
                playerAtirando(player, 'down');
            } else if (keyCode === LEFT_ARROW) {
                playerAtirando(player, 'left');
            } else if (keyCode === RIGHT_ARROW) {
                playerAtirando(player, 'right');
            }
        }

        if (keyCode === 69) { // Tecla 'E' para espadinha
            if (player.atacarComEspadinha) {
                player.atacarComEspadinha();
            }
        }
    }

    // Tecla ESC para voltar ao menu de qualquer lugar
    if (keyCode === 27) { // Tecla ESC
        estadoJogo = ESTADO_MENU;
        console.log("⎋ Voltando ao menu...");
    }

    return false;
}
function spawnInimigo() {
    let tipo = random(1, 3) <= 1.5 ? 1 : 2; // 50% chance de cada tipo
    let x, y;

    // Spawn em bordas aleatórias
    let lado = floor(random(4));
    switch (lado) {
        case 0: // Topo
            x = random(width);
            y = -20;
            break;
        case 1: // Direita
            x = width + 20;
            y = random(height);
            break;
        case 2: // Baixo
            x = random(width);
            y = height + 20;
            break;
        case 3: // Esquerda
            x = -20;
            y = random(height);
            break;
    }

    // ✅ VERIFICAÇÃO DE SEGURANÇA
    if (typeof Inimigo !== 'undefined') {
        inimigos.push(new Inimigo(x, y, 10, 10, tipo));
        totalInimigosSpawnados++;
        console.log("👹 Inimigo spawnado! Tipo: " + tipo + " | Total: " + inimigos.length);
    } else {
        console.error("❌ Classe Inimigo não carregada!");
    }
}

function atualizarSpawnInimigos() {
    tempoDeJogo++;

    // Spawn de inimigos a cada X frames
    if (tempoDeJogo - tempoUltimoSpawn > tempoEntreSpawns) {
        if (inimigos.length < 15) { // Limite máximo de inimigos
            spawnInimigo();
            tempoUltimoSpawn = tempoDeJogo;
        }
    }

    // Aumenta wave a cada 30 segundos
    if (tempoDeJogo % 1800 === 0) { // 30 segundos
        waveAtual++;
        inimigosPorWave++;
        tempoEntreSpawns = max(30, tempoEntreSpawns - 10); // Aumenta frequência
        console.log("🌊 NOVA WAVE: " + waveAtual + " | Inimigos por wave: " + inimigosPorWave);
    }
}
function spawnPoder() {
    let x, y;
    let posicaoValida = false;

    // Encontra uma posição que não colida com paredes
    while (!posicaoValida) {
        x = random(50, width - 50);
        y = random(50, height - 50);
        posicaoValida = true;

        // Verifica colisão com paredes
        for (let parede of paredes) {
            if (collideRectRect(x, y, 20, 20, parede.x, parede.y, parede.w, parede.h)) {
                posicaoValida = false;
                break;
            }
        }
    }

    if (poderAtual === 'balas') {
        itens.push(new ItemBalas(x, y));
        console.log("🔵 Poder de Balas spawnado!");
    } else {
        itens.push(new ItemEspadinha(x, y));
        console.log("🟡 Poder de Espadinha spawnado!");
    }

    tempoUltimoPoder = tempoDeJogo;
}

function atualizarSpawnPoderes() {
    // Spawna novo poder a cada 20 segundos ou quando não há poderes
    if ((tempoDeJogo - tempoUltimoPoder > 1200 || itens.length === 0) && inimigos.length > 0) {
        // Alterna entre os poderes
        poderAtual = poderAtual === 'balas' ? 'espada' : 'balas';
        spawnPoder();
    }
}
function keyPressed() {
    // Só processa teclas se estiver no estado JOGANDO
    if (estadoJogo !== ESTADO_JOGANDO) return false;

    // Sistema de balas (setas)
    if (keyCode === UP_ARROW) {
        if (player.temBalas) {
            player.atirar('up');
        } else if (player.temEspadinha) {
            player.atacarComEspadinha();
        }
    } else if (keyCode === DOWN_ARROW) {
        if (player.temBalas) {
            player.atirar('down');
        } else if (player.temEspadinha) {
            player.atacarComEspadinha();
        }
    } else if (keyCode === LEFT_ARROW) {
        if (player.temBalas) {
            player.atirar('left');
        } else if (player.temEspadinha) {
            player.atacarComEspadinha();
        }
    } else if (keyCode === RIGHT_ARROW) {
        if (player.temBalas) {
            player.atirar('right');
        } else if (player.temEspadinha) {
            player.atacarComEspadinha();
        }
    }

    // Tecla ESC para voltar ao menu
    if (keyCode === 27) {
        estadoJogo = ESTADO_MENU;
        console.log("⎋ Voltando ao menu...");
    }

    return false;
}

// E ADICIONE esta função para atualizar balas:
function atualizarPlayerBalas(player, inimigos) {
    for (let i = player.balas.length - 1; i >= 0; i--) {
        player.balas[i].update();

        for (let j = inimigos.length - 1; j >= 0; j--) {
            if (player.balas[i].checkColisao(inimigos[j])) {
                inimigos[j].tomandoDano();
                player.balas[i].active = false;
                if (inimigos[j].vida <= 0) {
                    inimigos.splice(j, 1);
                }
                break;
            }
        }

        if (!player.balas[i].active) {
            player.balas.splice(i, 1);
        }
    }
}