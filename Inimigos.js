// === Inimigos.js ===

// Classe para as balas dos inimigos (colocar ANTES da classe Inimigo)
class AtaqueInimigo {
  constructor(x, y, direction) {
    this.x = x;
    this.y = y;
    this.w = 4;
    this.h = 4;
    this.speed = 4;
    this.direction = direction;
    this.active = true;
    this.color = color(255, 100, 0); // Laranja
  }

  move() {
    if (this.direction === 'up') this.y -= this.speed;
    else if (this.direction === 'down') this.y += this.speed;
    else if (this.direction === 'left') this.x -= this.speed;
    else if (this.direction === 'right') this.x += this.speed;

    if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
      this.active = false;
    }
  }

  display() {
    fill(this.color);
    noStroke();
    rect(this.x, this.y, this.w, this.h);
  }

  checkColisao(obj) {
    return collideRectRect(this.x, this.y, this.w, this.h, obj.x, obj.y, obj.w, obj.h);
  }

  update() {
    this.move();
    this.display();
  }
}

// Agora a classe Inimigo
class Inimigo {
  constructor(x, y, w, h, tipo = 1) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.tipo = tipo; // 1 = Perseguidor, 2 = Atirador

    if (this.tipo === 1) {
      this.color = color(255, 0, 0); // Vermelho - Perseguidor
      this.velocidade = 2;
      this.vida = 2;
    } else {
      this.color = color(255, 100, 0); // Laranja - Atirador
      this.velocidade = 1.5;
      this.vida = 3;
    }

    this.tempodeataque = 0;
    this.podeatirar = true;
    this.balas = [];
    this.invencivel = false;
    this.invencivelTimer = 0;
  }

  display() {
    fill(this.color);
    noStroke();
    rect(this.x, this.y, this.w, this.h);
  }

  move() {
    // Movimento é controlado pelo seguindoPlayer
  }

  seguindoPlayer(player) {
    let dx = player.x - this.x;
    let dy = player.y - this.y;

    let distancia = sqrt(dx * dx + dy * dy);
    if (distancia > 0 && distancia < 400) { // Só segue se estiver perto
      this.x += (dx / distancia) * this.velocidade;
      this.y += (dy / distancia) * this.velocidade;
    }

    this.x = constrain(this.x, 0, width - this.w);
    this.y = constrain(this.y, 0, height - this.h);
  }

  // Método para inimigos atiradores
  atirar(player) {
    if (this.tipo === 2 && this.podeatirar) {
      let dx = player.x - this.x;
      let dy = player.y - this.y;
      let distancia = sqrt(dx * dx + dy * dy);

      if (distancia > 0 && distancia < 300) { // Só atira se estiver perto
        let direcaoX = dx / distancia;
        let direcaoY = dy / distancia;

        // Determina direção aproximada
        let direcao;
        if (abs(direcaoX) > abs(direcaoY)) {
          direcao = direcaoX > 0 ? 'right' : 'left';
        } else {
          direcao = direcaoY > 0 ? 'down' : 'up';
        }

        let balaX = this.x + this.w / 2;
        let balaY = this.y + this.h / 2;
        this.balas.push(new AtaqueInimigo(balaX, balaY, direcao));
        this.podeatirar = false;
        this.tempodeataque = 180; // 3 segundos (60 frames = 1 segundo)
      }
    }
  }

  atualizarBalas(player) {
    // Atualiza cooldown do tiro
    if (!this.podeatirar) {
      this.tempodeataque -= 1;
      if (this.tempodeataque <= 0) {
        this.podeatirar = true;
      }
    }

    // Atualiza balas do inimigo
    for (let i = this.balas.length - 1; i >= 0; i--) {
      this.balas[i].update();

      // Verifica colisão com player
      if (this.balas[i].checkColisao(player)) {
        if (!player.invencivel) {
          player.tomandoDano();
        }
        this.balas[i].active = false;
      }

      // Remove balas inativas
      if (!this.balas[i].active) {
        this.balas.splice(i, 1);
      }
    }
  }

  checkColisao(player) {
    return collideRectRect(this.x, this.y, this.w, this.h, player.x, player.y, player.w, player.h);
  }

  tomandoDano() {
    if (!this.invencivel) {
      this.vida -= 1;
      this.invencivel = true;
      this.invencivelTimer = 10;
      console.log('inimigo atingido! vida restante: ' + this.vida + ' | Tipo: ' + this.tipo);
    }
  }

  update(player) {
    // Atualiza invencibilidade
    if (this.invencivel) {
      this.invencivelTimer -= 1;
      if (this.invencivelTimer <= 0) {
        this.invencivel = false;
      }
    }

    this.seguindoPlayer(player);

    // Inimigos tipo 2 atiram
    if (this.tipo === 2) {
      this.atirar(player);
      this.atualizarBalas(player);
    }

    let colidindo = this.checkColisao(player);

    if (colidindo && !player.invencivel) {
      player.tomandoDano();
    }

    // Efeito de piscar quando invencível
    if (!this.invencivel || frameCount % 10 < 5) {
      this.display();
    }

    fill(255);
    textSize(12);
    text(this.vida, this.x + this.w / 2 - 5, this.y - 5);

    // Mostra tipo do inimigo
    if (this.tipo === 2) {
      fill(255, 200, 0);
      text('⚡', this.x + this.w / 2 - 5, this.y - 20);
    }
  }
}