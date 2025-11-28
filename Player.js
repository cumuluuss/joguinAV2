// === Player.js ===
class Player {
  constructor(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.vida = 3;
    this.color = 0;
    this.speed = 5;
    this.balas = [];
    this.invencivel = false;
    this.invencivelTimer = 0;
    this.tempodeataque = 0;
    this.podeatirar = true;

    // Sistema de poderes
    this.temEspadinha = false;
    this.temBalas = true; // Começa com balas
    this.espadinha = null;
  }

  display() {
    if (this.invencivel) {
      fill(0, 0, 255);
    } else {
      fill(this.color);
    }
    noStroke();
    rect(this.x, this.y, this.w, this.h);
  }

  move() {
    if (keyIsDown(65)) this.x -= this.speed;
    if (keyIsDown(68)) this.x += this.speed;
    if (keyIsDown(87)) this.y -= this.speed;
    if (keyIsDown(83)) this.y += this.speed;

    this.x = constrain(this.x, 0, width - this.w);
    this.y = constrain(this.y, 0, height - this.h);
  }

  tomandoDano() {
    if (this.vida > 0 && !this.invencivel) {
      this.vida -= 1;
      this.invencivel = true;
      this.invencivelTimer = 60;
      console.log('DANO TOMADO! Vida restante: ' + this.vida);

      if (this.vida <= 0) {
        console.log('Game Over!');
      }
    }
  }

  // Método para pegar a espadinha
  pegarEspadinha() {
    if (!this.temEspadinha) {
      this.temEspadinha = true;
      this.temBalas = false; // Perde as balas
      this.balas = []; // Remove todas as balas existentes
      this.espadinha = new Espadinha(this.x, this.y, 'right');
      console.log("🎁 Espadinha coletada! Sistema de balas desativado.");
    }
  }

  // Método para pegar balas
  pegarBalas() {
    if (!this.temBalas) {
      this.temBalas = true;
      this.temEspadinha = false; // Perde a espadinha
      this.espadinha = null;
      console.log("🎁 Balas coletadas! Sistema de espadinha desativado.");
    }
  }

  // Método para atacar com espadinha (agora pelas setas)
  atacarComEspadinha() {
    if (this.temEspadinha && this.espadinha && this.espadinha.cooldown === 0) {
      let espadaX = this.x + this.w / 2;
      let espadaY = this.y + this.h / 2;

      // Determina direção baseada na última tecla de seta pressionada
      let direcao = 'right'; // padrão
      if (keyIsDown(UP_ARROW)) direcao = 'up';
      else if (keyIsDown(DOWN_ARROW)) direcao = 'down';
      else if (keyIsDown(LEFT_ARROW)) direcao = 'left';
      else if (keyIsDown(RIGHT_ARROW)) direcao = 'right';

      this.espadinha.ativar(espadaX, espadaY, direcao);
      return true;
    }
    return false;
  }

  // Método para atirar (só funciona se tiver balas)
  atirar(direcao) {
    if (this.temBalas && this.podeatirar) {
      let balaX = this.x + this.w / 2;
      let balaY = this.y + this.h / 2;
      this.balas.push(new Ataques(balaX, balaY, direcao));
      this.podeatirar = false;
      this.tempodeataque = 15; // Cooldown mais curto para balas
      return true;
    }
    return false;
  }

  update() {
    this.move();

    // Sistema de invencibilidade
    if (this.invencivel) {
      this.invencivelTimer -= 1;
      if (this.invencivelTimer <= 0) {
        this.invencivel = false;
      }
    }

    // Sistema de cooldown do tiro (só se tiver balas)
    if (this.temBalas && !this.podeatirar) {
      this.tempodeataque -= 1;
      if (this.tempodeataque <= 0) {
        this.podeatirar = true;
      }
    }

    // Atualiza espadinha se tiver
    if (this.temEspadinha && this.espadinha) {
      this.espadinha.update();
    }

    this.display();
    this.displayHealth();
    this.displayPoderStatus();
  }

  displayHealth() {
    fill(255);
    textSize(16);
    text('Vida: ' + this.vida, 10, 20);
  }

  displayPoderStatus() {
    fill(255);
    textSize(12);

    if (this.temBalas) {
      text('Poder: Balas (Setas)', 10, 40);
      if (!this.podeatirar) {
        text('Recarregando...', 10, 55);
      }
    } else if (this.temEspadinha) {
      text('Poder: Espadinha (Setas)', 10, 40);
      if (this.espadinha.cooldown > 0) {
        text(`Cooldown: ${(this.espadinha.cooldown/60).toFixed(1)}s`, 10, 55);
      } else {
        text('Pronta!', 10, 55);
      }
    }
  }
}