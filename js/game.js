class MainScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainScene' });
    }

    preload() {
        // Load background, room, and UI elements
        this.load.image('bg', gameAssets['bg']);
        this.load.image('room', gameAssets['room']);
        this.load.image('uibox', gameAssets['uibox']);
        this.load.audio('bgm', gameAssets['bgm']);
        this.load.audio('click_sfx', gameAssets['click']);
        this.load.audio('create_sfx', gameAssets['create_sfx']);

        // Load 10 furniture objects
        this.load.image('obj_00', gameAssets['obj_00']);
        this.load.image('obj_01', gameAssets['obj_01']);
        this.load.image('obj_02', gameAssets['obj_02']);
        this.load.image('obj_03', gameAssets['obj_03']);
        this.load.image('obj_04', gameAssets['obj_04']);
        this.load.image('obj_05', gameAssets['obj_05']);
        this.load.image('obj_06', gameAssets['obj_06']);
        this.load.image('obj_07', gameAssets['obj_07']);
        this.load.image('obj_08', gameAssets['obj_08']);
        this.load.image('obj_09', gameAssets['obj_09']);
    }

    create() {
        // Game variables
        this.points = 0;
        this.generatedCount = 0;

        // Define normal thresholds
        this.standardThresholds = [10, 20, 40, 80, 160, 320, 640, 1280, 2560, 5120];

        // Dev test mode (points thresholds are smaller for testing if URL param exists)
        const urlParams = new URLSearchParams(window.location.search);
        this.isTestMode = urlParams.has('test');
        this.thresholds = this.isTestMode ? [2, 4, 6, 8, 10, 12, 14, 16, 18, 20] : [...this.standardThresholds];

        // Define furniture and placement (using user's specific coordinates)
        // Define furniture and placement (using precise matching relative to 1080x1920)
        this.furnitureConfig = [
            { key: 'obj_07', x: 520, y: 1147, z: 10 }, // Carpet
            { key: 'obj_04', x: 747, y: 763, z: 20 }, // Wall clock
            { key: 'obj_01', x: 351, y: 937, z: 30 }, // Bookshelf
            { key: 'obj_00', x: 575, y: 929, z: 30 }, // Bed
            { key: 'obj_06', x: 786, y: 1050, z: 40 }, // Trash bin
            { key: 'obj_05', x: 880, y: 1063, z: 50 }, // Refrigerator
            { key: 'obj_02', x: 231, y: 1073, z: 50 }, // Desk
            { key: 'obj_03', x: 225, y: 1067, z: 55 }, // Plant + Chair
            { key: 'obj_09', x: 420, y: 1180, z: 60 }, // Cat
            { key: 'obj_08', x: 650, y: 1150, z: 60 }  // Dog
        ];

        // Shuffle the furniture order so it appears randomly
        Phaser.Utils.Array.Shuffle(this.furnitureConfig);

        // 1. Background setup
        // Center the background. If bg is not 1080x1920, it will be placed in center.
        let bg = this.add.image(540, 960, 'bg');
        // If the background doesn't naturally fit 1080x1920, scale it to cover
        bg.setDisplaySize(1080, 1920);

        // Room image on top of background. 
        // Background particles will spawn later on top or we can change depth if needed
        let room = this.add.image(540, 960, 'room');

        // Background subtle color shift (More natural, slow breathing effect)
        this.tweens.addCounter({
            from: 240,
            to: 255,
            duration: 6000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            onUpdate: (tween) => {
                let v = Math.floor(tween.getValue());
                bg.setTint(Phaser.Display.Color.GetColor(v, v, v));
            }
        });

        // 2. UI Setup
        const uiY = 120;

        // Top Left UI (Audio Control)
        this.add.image(280, uiY, 'uibox').setDepth(100);
        this.volDownBtn = this.add.text(150, uiY, ' 🔉- ', { fontSize: '32px', fontFamily: 'sans-serif', color: '#4a3b32', fontStyle: 'bold' }).setOrigin(0.5).setDepth(100).setInteractive();
        this.muteBtn = this.add.text(280, uiY, '🔊 50%', { fontSize: '32px', fontFamily: 'sans-serif', color: '#4a3b32', fontStyle: 'bold' }).setOrigin(0.5).setDepth(100).setInteractive();
        this.volUpBtn = this.add.text(410, uiY, ' 🔊+ ', { fontSize: '32px', fontFamily: 'sans-serif', color: '#4a3b32', fontStyle: 'bold' }).setOrigin(0.5).setDepth(100).setInteractive();

        this.bgMusic = this.sound.add('bgm', { loop: true, volume: 0.5 });
        this.bgMusic.play();

        // 강제로 첫 클릭 시 BGM이 재생되도록 보장 (브라우저 자동재생 차단 대비)
        this.input.once('pointerdown', () => {
            if (!this.bgMusic.isPlaying && !this.isMuted) {
                this.bgMusic.play();
            }
        });

        this.currentVol = 0.5;
        this.isMuted = false;

        let updateAudioUI = () => {
            if (this.isMuted || this.currentVol <= 0.01) {
                this.muteBtn.setText('🔇 OFF');
                this.bgMusic.setVolume(0);
            } else {
                let v = Math.round(this.currentVol * 100);
                this.muteBtn.setText(`🔊 ${v}%`);
                this.bgMusic.setVolume(this.currentVol);
            }
        };

        this.volDownBtn.on('pointerdown', (pointer) => {
            if (pointer && pointer.event) pointer.event.stopPropagation();
            this.currentVol = Math.max(0, this.currentVol - 0.1);
            if (this.currentVol <= 0.01) this.isMuted = true;
            else this.isMuted = false;
            updateAudioUI();
        });

        this.volUpBtn.on('pointerdown', (pointer) => {
            if (pointer && pointer.event) pointer.event.stopPropagation();
            this.currentVol = Math.min(1, this.currentVol + 0.1);
            this.isMuted = false;
            updateAudioUI();
        });

        this.muteBtn.on('pointerdown', (pointer) => {
            if (pointer && pointer.event) pointer.event.stopPropagation();
            this.isMuted = !this.isMuted;
            if (!this.isMuted && this.currentVol <= 0.01) {
                this.currentVol = 0.5;
            }
            updateAudioUI();
        });

        // Top Right UI (Points)
        this.add.image(800, uiY, 'uibox').setDepth(100);
        this.pointText = this.add.text(800, uiY, '0', {
            fontSize: '40px',
            fontFamily: 'sans-serif',
            color: '#4a3b32',
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(100);

        // Bottom Guide Text
        let guideText = this.add.text(540, 1600, '기다리면 포인트가 쌓이게 되고, 클릭하면 가구가 생성됩니다.', {
            fontSize: '40px',
            fontFamily: 'sans-serif',
            color: '#ffffff'
        }).setOrigin(0.5).setDepth(100);

        this.tweens.add({
            targets: guideText,
            alpha: 0.2,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // 3. Idle Point Generator
        this.pointTimer = this.time.addEvent({
            delay: 1000, // 1 second
            callback: this.incrementPoints,
            callbackScope: this,
            loop: true
        });

        // 5. Background Ambient Effects
        this.bgEffectTimer = this.time.addEvent({
            delay: 1500,
            callback: this.spawnRandomBackgroundEffect,
            callbackScope: this,
            loop: true
        });

        // 4. Input interactions
        this.input.on('pointerdown', (pointer, currentlyOver) => {
            if (currentlyOver && currentlyOver.length > 0) return; // Prevent background clicks when clicking UI buttons

            if (!this.isMuted) {
                this.sound.play('click_sfx', { volume: this.currentVol });
            }

            // Click particle effect
            this.createClickEffect(pointer.x, pointer.y);

            // Generate furniture ONLY on click if points threshold is met
            this.checkFurnitureGeneration();
        });

        // Dev Testing: Press space to add 10 points
        this.input.keyboard.on('keydown-SPACE', () => {
            this.incrementPoints(10);
        });

        this.objOffsetX = 0;
        this.objOffsetY = 0;
    }

    incrementPoints(amount = 1) {
        if (this.generatedCount >= 10) return; // Stop if game is complete

        this.points += amount;
        this.pointText.setText(this.points.toLocaleString());

        // "+1" visually
        this.showPointGainEffect(amount);
    }

    showPointGainEffect(amount) {
        // Show "+1" rising from UI box
        let plusText = this.add.text(800 + Phaser.Math.Between(-30, 30), 120 + Phaser.Math.Between(10, 30), `+${amount}`, {
            fontSize: '96px',
            fontFamily: 'sans-serif',
            color: '#ffffff',
            stroke: '#4a3b32',
            strokeThickness: 8,
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(101);

        this.tweens.add({
            targets: plusText,
            y: plusText.y - 150,
            alpha: 0,
            duration: 800,
            ease: 'Power1',
            onComplete: () => { plusText.destroy(); }
        });
    }

    spawnRandomBackgroundEffect() {
        if (this.generatedCount >= 10) return; // Stop showing if game is complete

        let rx = Phaser.Math.Between(100, 980);
        let ry = Phaser.Math.Between(200, 1600);
        let size = Phaser.Math.Between(25, 45);

        let bubble = this.add.container(rx, ry).setDepth(5);

        let graphic = this.add.graphics();
        // Light blue bubble
        graphic.fillStyle(0x88ccff, 0.3);
        graphic.fillCircle(0, 0, size);
        graphic.lineStyle(3, 0x88ccff, 0.8);
        graphic.strokeCircle(0, 0, size);
        // Bubble highlight
        graphic.fillStyle(0xffffff, 0.8);
        graphic.fillCircle(-size / 3, -size / 3, size / 5);

        bubble.add(graphic);
        bubble.setAlpha(0);

        // Fade in
        this.tweens.add({
            targets: bubble,
            alpha: 1,
            duration: 300
        });

        // Float up and pop
        this.tweens.add({
            targets: bubble,
            y: ry - Phaser.Math.Between(200, 400),
            duration: Phaser.Math.Between(2000, 3500),
            ease: 'Sine.easeInOut',
            onComplete: () => {
                // Pop animation
                this.tweens.add({
                    targets: bubble,
                    scaleX: 1.5,
                    scaleY: 1.5,
                    alpha: 0,
                    duration: 150,
                    ease: 'Quad.easeOut',
                    onComplete: () => { bubble.destroy(); }
                });
            }
        });

        // Wobble left and right slightly
        this.tweens.add({
            targets: bubble,
            x: rx + Phaser.Math.Between(-30, 30),
            duration: Phaser.Math.Between(800, 1200),
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    createClickEffect(x, y) {
        // Outer expanding circle
        let circle1 = this.add.graphics().setDepth(100);
        circle1.lineStyle(4, 0xffd700, 1);
        circle1.strokeCircle(x, y, 15);

        // Inner solid circle
        let circle2 = this.add.graphics().setDepth(100);
        circle2.fillStyle(0xffffff, 1);
        circle2.fillCircle(x, y, 10);

        this.tweens.add({
            targets: circle1,
            scaleX: 4,
            scaleY: 4,
            alpha: 0,
            duration: 500,
            ease: 'Cubic.easeOut',
            onComplete: () => { circle1.destroy(); }
        });

        this.tweens.add({
            targets: circle2,
            scaleX: 0,
            scaleY: 0,
            alpha: 0,
            duration: 300,
            ease: 'Quad.easeIn',
            onComplete: () => { circle2.destroy(); }
        });

        // Bursting particles
        for (let i = 0; i < 6; i++) {
            let angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            let distance = Phaser.Math.Between(40, 80);

            let p = this.add.graphics().setDepth(100);
            p.fillStyle(0xffaa00, 1);
            p.fillCircle(x, y, 4);

            this.tweens.add({
                targets: p,
                x: x + Math.cos(angle) * distance,
                y: y + Math.sin(angle) * distance,
                alpha: 0,
                scaleX: 0,
                scaleY: 0,
                duration: 600,
                ease: 'Cubic.easeOut',
                onComplete: () => { p.destroy(); }
            });
        }
    }

    checkFurnitureGeneration() {
        if (this.generatedCount >= 10) return;

        // Peak at the next target
        let nextTarget = this.thresholds[this.generatedCount];

        // Only generate ONE furniture per click if threshold is met
        if (this.points >= nextTarget) {
            this.generateFurniture();

            // Check if we hit the limit
            if (this.generatedCount >= 10) {
                this.completeGame();
            }
        }
    }

    generateFurniture() {
        // Pop from the pre-shuffled list
        let data = this.furnitureConfig.pop();

        // Spawn object at the defined coordinates, adjusted for the 1080x1920 center.
        let finalX = data.x + this.objOffsetX;
        let finalY = data.y + this.objOffsetY;

        if (!this.isMuted) {
            this.sound.play('create_sfx', { volume: this.currentVol });
        }

        let obj = this.add.image(finalX, finalY, data.key);
        obj.setScale(0); // For pop-in effect
        obj.setDepth(data.z); // Apply proper depth layer

        // Bounce-in ease
        this.tweens.add({
            targets: obj,
            scaleX: 1,
            scaleY: 1,
            duration: 800,
            ease: 'Elastic.easeOut'
        });

        this.generatedCount++;
    }

    completeGame() {
        // Stop timer
        if (this.pointTimer) this.pointTimer.remove();
        if (this.bgEffectTimer) this.bgEffectTimer.remove();

        // Create overlay
        let overlay = this.add.rectangle(540, 960, 1080, 1920, 0x000000, 0.7);
        overlay.setAlpha(0).setDepth(200);

        let startText = this.add.text(540, 860, '축하합니다!', {
            fontSize: '80px',
            fontFamily: 'sans-serif',
            color: '#fff200',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5).setAlpha(0).setDepth(200);

        let subText = this.add.text(540, 960, '모든 가구를 성공적으로 배치했습니다.', {
            fontSize: '32px',
            fontFamily: 'sans-serif',
            color: '#ffffff'
        }).setOrigin(0.5).setAlpha(0).setDepth(200);

        this.tweens.add({
            targets: [overlay, startText, subText],
            alpha: 1,
            duration: 1000,
            ease: 'Power2'
        });
    }
}

const config = {
    type: Phaser.AUTO,
    width: 1080,
    height: 1920,
    backgroundColor: '#000000',
    parent: 'game-container',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [MainScene]
};

const game = new Phaser.Game(config);
