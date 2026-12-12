/**
 * MVG Junior — Musical Video Game Junior
 * Blocks co-designed by Conductive Music and AISTAP students.
 */
//% weight=100 color="#f0b400" icon="\uf11b" block="MVG Junior"
//% groups='["Music", "Punti", "Azioni"]'
namespace mvgJunior {

    // Longest single note the sound engine accepts, in ms
    const MAX_NOTE_MS = 65535;

    // Start one note now, without waiting for it to finish
    function startNote(frequency: number, ms: number, wave: number) {
        if (frequency <= 0 || ms <= 0) return;
        const buf = control.createBuffer(12);
        music.addNote(buf, 0, Math.min(ms, MAX_NOTE_MS), 255, 255, wave, frequency, music.volume(), frequency);
        music.playInstructions(0, buf);
    }

    // Same wave codes as Arcade's sound effect block
    function waveCode(wave: WaveShape): number {
        switch (wave) {
            case WaveShape.Square: return 15;
            case WaveShape.Triangle: return 1;
            case WaveShape.Noise: return 18;
            case WaveShape.Sawtooth: return 2;
            default: return 3; // sine
        }
    }

    class ChordPlayable extends music.Playable {
        constructor(public notes: number[], public duration: number, public wave: number) {
            super();
        }

        play(playbackMode: music.PlaybackMode) {
            if (playbackMode === music.PlaybackMode.LoopingInBackground) {
                this.loop();
                return;
            }
            for (const n of this.notes) startNote(n, this.duration, this.wave);
            if (playbackMode === music.PlaybackMode.UntilDone) pause(this.duration);
        }
    }

    // Most notes the Arcade sound engine can play at once
    const MAX_CHORD_NOTES = 8;

    /**
     * Play notes together, as a chord. Press + to add notes and - to remove them.
     * @param wave the type of sound, eg: WaveShape.Sine
     * @param duration how long the chord lasts, eg: BeatFraction.Whole
     * @param playbackMode wait for the chord to end, or play it in the background
     * @param note1 the first note, eg: Note.C
     * @param note2 the second note, eg: Note.E
     * @param note3 the third note, eg: Note.G
     */
    //% blockId=mvgjunior_play_chord
    //% block="play chord with sound $wave for $duration $playbackMode notes $note1 $note2 $note3 || $note4 $note5 $note6 $note7 $note8"
    //% duration.shadow=device_beat
    //% note1.shadow=device_note note1.defl=262
    //% note2.shadow=device_note note2.defl=330
    //% note3.shadow=device_note note3.defl=392
    //% note4.shadow=device_note note4.defl=523
    //% note5.shadow=device_note note5.defl=659
    //% note6.shadow=device_note note6.defl=784
    //% note7.shadow=device_note note7.defl=1047
    //% note8.shadow=device_note note8.defl=1319
    //% expandableArgumentMode=enabled
    //% inlineInputMode=inline
    //% group="Music" weight=100
    export function playChord(wave: WaveShape, duration: number, playbackMode: music.PlaybackMode,
        note1: number, note2: number, note3: number,
        note4?: number, note5?: number, note6?: number, note7?: number, note8?: number): void {
        const notes: number[] = [];
        for (const n of [note1, note2, note3, note4, note5, note6, note7, note8]) {
            if (n && n > 0 && notes.length < MAX_CHORD_NOTES) notes.push(n);
        }
        new ChordPlayable(notes, duration, waveCode(wave)).play(playbackMode);
    }

    // ---------------- Drum machine ----------------

    const DRUM_STEPS = 16;
    const DRUM_ROWS = 10;
    // Guide colours of the empty grid: light (13) and darker (11) every four steps.
    // Any other colour painted on a square means "play".
    function isHit(colour: number): boolean {
        return colour != 0 && colour != 11 && colour != 13;
    }

    // One drum sound: a list of segments [wave, ms, startHz, endHz, startVolume, endVolume]
    function playSegments(segments: number[][]) {
        const buf = control.createBuffer(12 * segments.length);
        let ptr = 0;
        for (const s of segments) {
            ptr = music.addNote(buf, ptr, s[1], s[4], s[5], s[0], s[2], music.volume(), s[3]);
        }
        music.playInstructions(0, buf);
    }

    // Wave codes: 1 triangle, 3 sine, 5 white noise, 15 square
    function playDrum(row: number) {
        switch (row) {
            case 0: // kick
                playSegments([[3, 140, 150, 40, 255, 0]]); break;
            case 1: // hi-hat
                playSegments([[5, 45, 8000, 8000, 140, 0]]); break;
            case 2: // snare
                playSegments([[5, 130, 4000, 4000, 200, 0]]);
                playSegments([[3, 70, 190, 150, 180, 0]]); break;
            case 3: // tom 1 (high)
                playSegments([[3, 170, 280, 190, 255, 0]]); break;
            case 4: // tom 2 (mid)
                playSegments([[3, 190, 200, 140, 255, 0]]); break;
            case 5: // tom 3 (floor tom)
                playSegments([[3, 240, 140, 90, 255, 0]]); break;
            case 6: // ride cymbal
                playSegments([[5, 280, 6000, 6000, 70, 0]]);
                playSegments([[1, 280, 2800, 2700, 60, 0]]); break;
            case 7: // crash cymbal
                playSegments([[5, 800, 6000, 6000, 200, 0]]); break;
            case 8: // clap
                playSegments([[5, 12, 5000, 5000, 220, 60], [5, 10, 5000, 5000, 0, 0],
                    [5, 12, 5000, 5000, 220, 60], [5, 10, 5000, 5000, 0, 0],
                    [5, 100, 5000, 5000, 200, 0]]); break;
            case 9: // cowbell
                playSegments([[15, 140, 800, 800, 150, 0]]);
                playSegments([[15, 140, 540, 540, 150, 0]]); break;
        }
    }

    class DrumPatternPlayable extends music.Playable {
        constructor(public pattern: Image, public bpm: number) {
            super();
        }

        play(playbackMode: music.PlaybackMode) {
            if (playbackMode === music.PlaybackMode.LoopingInBackground) {
                this.loop();
            } else if (playbackMode === music.PlaybackMode.InBackground) {
                control.runInParallel(() => this.playOnce());
            } else {
                this.playOnce();
            }
        }

        playOnce() {
            if (!this.pattern) return;
            const stepMs = 60000 / Math.max(this.bpm, 1) / 4; // each step is a sixteenth note
            for (let step = 0; step < DRUM_STEPS; step++) {
                if (this.stopped) return;
                for (let row = 0; row < DRUM_ROWS; row++) {
                    if (isHit(this.pattern.getPixel(step, row))) playDrum(row);
                }
                pause(stepMs);
            }
        }
    }

    /**
     * The drum grid: 16 steps (columns) and 10 drums (rows).
     * Rows from the top: kick, hi-hat, snare, tom 1, tom 2, floor tom, ride, crash, clap, cowbell.
     */
    //% blockId=mvgjunior_drum_grid block="$pattern"
    //% shim=TD_ID
    //% pattern.fieldEditor="sprite"
    //% pattern.fieldOptions.taggedTemplate="img"
    //% pattern.fieldOptions.decompileIndirectFixedInstances="true"
    //% pattern.fieldOptions.decompileArgumentAsString="true"
    //% pattern.fieldOptions.initWidth=16
    //% pattern.fieldOptions.initHeight=10
    //% pattern.fieldOptions.disableResize=true
    //% duplicateShadowOnDrag
    //% blockHidden=true
    export function _drumGrid(pattern: Image): Image {
        return pattern;
    }

    /**
     * Play a 16-step drum pattern. Paint a square with any bright colour to play that drum on that step.
     * Rows from the top: kick, hi-hat, snare, tom 1, tom 2, floor tom, ride, crash, clap, cowbell.
     * @param pattern the drum grid
     * @param bpm the tempo in beats per minute, eg: 120
     * @param playbackMode play once and wait, play in the background, or keep looping
     */
    //% blockId=mvgjunior_play_drum_pattern
    //% block="play drum canvas $pattern at $bpm bpm $playbackMode"
    //% pattern.shadow=mvgjunior_drum_grid
    //% pattern.defl="img`ddddbbbbddddbbbb&#10;ddddbbbbddddbbbb&#10;ddddbbbbddddbbbb&#10;ddddbbbbddddbbbb&#10;ddddbbbbddddbbbb&#10;ddddbbbbddddbbbb&#10;ddddbbbbddddbbbb&#10;ddddbbbbddddbbbb&#10;ddddbbbbddddbbbb&#10;ddddbbbbddddbbbb`"
    //% bpm.min=40 bpm.max=240 bpm.defl=120
    //% inlineInputMode=inline
    //% group="Music" weight=90
    export function playDrumPattern(pattern: Image, bpm: number, playbackMode: music.PlaybackMode): void {
        new DrumPatternPlayable(pattern, bpm).play(playbackMode);
    }

    // ---------------- Drum machine with one row per drum ----------------

    export enum Drum {
        //% block="KIK"
        Kick = 0,
        //% block="HAT"
        HiHat = 1,
        //% block="SNR"
        Snare = 2,
        //% block="TM1"
        Tom1 = 3,
        //% block="TM2"
        Tom2 = 4,
        //% block="TM3"
        FloorTom = 5,
        //% block="RID"
        Ride = 6,
        //% block="CRS"
        Crash = 7,
        //% block="CLP"
        Clap = 8,
        //% block="COW"
        Cowbell = 9
    }

    const MACHINE_STEPS = 8;

    class DrumRow {
        constructor(public drum: Drum, public steps: number[]) { }
    }

    // Rows collected while a "drum machine" block runs its inside
    let collectingRows: DrumRow[] = null;

    class DrumMachinePlayable extends music.Playable {
        constructor(public rows: DrumRow[], public bpm: number) {
            super();
        }

        play(playbackMode: music.PlaybackMode) {
            if (playbackMode === music.PlaybackMode.LoopingInBackground) {
                this.loop();
            } else if (playbackMode === music.PlaybackMode.InBackground) {
                control.runInParallel(() => this.playOnce());
            } else {
                this.playOnce();
            }
        }

        playOnce() {
            const stepMs = 60000 / Math.max(this.bpm, 1) / 2; // each step is an eighth note
            for (let step = 0; step < MACHINE_STEPS; step++) {
                if (this.stopped) return;
                for (const row of this.rows) {
                    if (row.steps[step]) playDrum(row.drum);
                }
                pause(stepMs);
            }
        }
    }

    /**
     * A drum machine: put drum rows inside it. Each row plays one drum over 16 steps.
     * @param bpm the tempo in beats per minute, eg: 120
     * @param playbackMode play once and wait, play in the background, or keep looping
     * @param rows the drum rows
     */
    //% blockId=mvgjunior_drum_machine
    //% block="drum machine at $bpm bpm $playbackMode"
    //% handlerStatement=1
    //% bpm.min=40 bpm.max=240 bpm.defl=120
    //% group="Music" weight=95
    export function drumMachine(bpm: number, playbackMode: music.PlaybackMode, rows: () => void): void {
        const previous = collectingRows;
        collectingRows = [];
        rows();
        const collected = collectingRows;
        collectingRows = previous;
        new DrumMachinePlayable(collected, bpm).play(playbackMode);
    }

    /**
     * One drum row: choose the drum, then type 1 on the steps where it plays and 0 where it rests. Put it inside a drum machine block.
     * @param drum the drum sound
     */
    //% blockId=mvgjunior_drum_row
    //% block="$drum $s1 $s2 $s3 $s4 · $s5 $s6 $s7 $s8"
    //% s1.defl=0
    //% s2.defl=0
    //% s3.defl=0
    //% s4.defl=0
    //% s5.defl=0
    //% s6.defl=0
    //% s7.defl=0
    //% s8.defl=0
    //% inlineInputMode=inline
    //% group="Music" weight=94
    export function drumRow(drum: Drum, s1: number, s2: number, s3: number, s4: number, s5: number, s6: number, s7: number, s8: number): void {
        if (collectingRows) collectingRows.push(new DrumRow(drum, [s1, s2, s3, s4, s5, s6, s7, s8]));
    }

    // ---------------- Points ----------------

    /**
     * Ricarica: run the code inside every time the score reaches another multiple of the chosen number of points (5, 10, 15...).
     * @param points how many points between one ricarica and the next, eg: 5
     */
    //% blockId=mvgjunior_on_every_points
    //% block="ricarica ogni $points punti"
    //% points.defl=5 points.min=1
    //% group="Punti" weight=80
    export function onEveryPoints(points: number, handler: () => void): void {
        if (!handler || points <= 0) return;
        let reached = Math.floor(info.score() / points);
        game.onUpdate(() => {
            const now = Math.floor(info.score() / points);
            if (now > reached) {
                // run once for every threshold crossed (e.g. from 4 to 11 points with 5: twice)
                while (reached < now) {
                    reached++;
                    control.runInParallel(handler);
                }
            } else if (now < reached) {
                reached = now; // score went down: wait for the next threshold again
            }
        });
    }

    // ---------------- Actions ----------------

    /**
     * Bomba: shoots projectiles in a circle from the sprite and destroys every enemy inside the circle.
     * @param sprite where the bomb starts, eg: mySprite
     * @param count how many projectiles, eg: 8
     * @param diameter the diameter of the circle in pixels, eg: 80
     * @param img the image of each projectile
     */
    //% blockId=mvgjunior_bomb
    //% block="bomba da $sprite=variables_get(mySprite) con $count proiettili diametro $diameter immagine $img"
    //% count.defl=8 count.min=1 count.max=36
    //% diameter.defl=80 diameter.min=10 diameter.max=320
    //% img.shadow=screen_image_picker
    //% img.defl="img`.44.&#10;4554&#10;4554&#10;.44.`"
    //% inlineInputMode=inline
    //% group="Azioni" weight=70
    export function bomb(sprite: Sprite, count: number, diameter: number, img: Image): void {
        if (!sprite || count < 1 || diameter <= 0) return;
        const x0 = sprite.x;
        const y0 = sprite.y;
        const radius = diameter / 2;
        const speed = 120; // pixels per second
        const life = Math.max(1, Math.round(radius / speed * 1000)); // ms to reach the edge of the circle
        const picture = img || image.create(2, 2);
        if (!img) picture.fill(4);

        // projectiles flying out in a circle
        for (let i = 0; i < count; i++) {
            const angle = 2 * Math.PI * i / count;
            const p = sprites.createProjectileFromSprite(picture, sprite, Math.cos(angle) * speed, Math.sin(angle) * speed);
            p.lifespan = life;
        }

        // the wave grows with the projectiles and destroys every enemy it reaches
        control.runInParallel(() => {
            const start = game.runtime();
            let finished = false;
            while (!finished) {
                const t = game.runtime() - start;
                if (t >= life) finished = true;
                const r = Math.min(radius, speed * t / 1000);
                for (const e of sprites.allOfKind(SpriteKind.Enemy)) {
                    const dx = e.x - x0;
                    const dy = e.y - y0;
                    if (dx * dx + dy * dy <= r * r) e.destroy(effects.disintegrate, 200);
                }
                if (!finished) pause(20);
            }
        });
    }

    // ---------------- Orbit ----------------

    class Orbit {
        constructor(public sprite: Sprite, public center: Sprite, public radius: number,
            public speed: number, public angle: number) { }
    }

    let orbits: Orbit[] = null;

    function startOrbitLoop() {
        if (orbits) return;
        orbits = [];
        game.onUpdate(() => {
            const dt = game.eventContext().deltaTime; // seconds since the last frame
            orbits = orbits.filter(o => !((o.sprite.flags | o.center.flags) & sprites.Flag.Destroyed));
            for (const o of orbits) {
                o.angle += o.speed * dt;
                const rad = o.angle * Math.PI / 180;
                o.sprite.x = o.center.x + Math.cos(rad) * o.radius;
                o.sprite.y = o.center.y + Math.sin(rad) * o.radius;
            }
        });
    }

    /**
     * Make a sprite spin around another sprite, like a moon around a planet.
     * @param sprite the sprite that spins, eg: palla
     * @param center the sprite in the middle, eg: mySprite
     * @param radius distance from the middle in pixels, eg: 20
     * @param speed degrees per second; 360 is one full turn per second, negative turns the other way, eg: 180
     */
    //% blockId=mvgjunior_orbit
    //% block="fai girare $sprite=variables_get(palla) intorno a $center=variables_get(mySprite) raggio $radius velocità $speed"
    //% radius.defl=20 speed.defl=180
    //% inlineInputMode=inline
    //% group="Azioni" weight=60
    export function orbit(sprite: Sprite, center: Sprite, radius: number, speed: number): void {
        if (!sprite || !center || sprite === center) return;
        startOrbitLoop();
        sprite.follow(null); // stop any "follow" so the two movements don't fight
        sprite.vx = 0;
        sprite.vy = 0;
        for (const o of orbits) {
            if (o.sprite === sprite) {
                o.center = center;
                o.radius = radius;
                o.speed = speed;
                return;
            }
        }
        const startAngle = Math.atan2(sprite.y - center.y, sprite.x - center.x) * 180 / Math.PI;
        orbits.push(new Orbit(sprite, center, radius, speed, startAngle));
    }

    /**
     * Stop a sprite from spinning around another sprite.
     * @param sprite the sprite that is spinning, eg: palla
     */
    //% blockId=mvgjunior_stop_orbit
    //% block="smetti di far girare $sprite=variables_get(palla)"
    //% group="Azioni" weight=59
    export function stopOrbit(sprite: Sprite): void {
        if (!orbits || !sprite) return;
        orbits = orbits.filter(o => o.sprite !== sprite);
    }
}
