/**
 * MVG Junior — Musical Video Game Junior
 * Blocks co-designed by Conductive Music and AISTAP students.
 */
//% weight=100 color="#f0b400" icon="" block="MVG Junior"
//% groups='["Music"]'
namespace mvgJunior {

    // Longest single note the sound engine accepts, in ms
    const MAX_NOTE_MS = 65535;

    // Start one note now, without waiting for it to finish
    function startNote(frequency: number, ms: number) {
        if (frequency <= 0 || ms <= 0) return;
        const buf = control.createBuffer(12);
        music.addNote(buf, 0, Math.min(ms, MAX_NOTE_MS), 255, 255, 3, frequency, music.volume(), frequency);
        music.playInstructions(0, buf);
    }

    class ChordPlayable extends music.Playable {
        constructor(public notes: number[], public duration: number) {
            super();
        }

        play(playbackMode: music.PlaybackMode) {
            if (playbackMode === music.PlaybackMode.LoopingInBackground) {
                this.loop();
                return;
            }
            for (const n of this.notes) startNote(n, this.duration);
            if (playbackMode === music.PlaybackMode.UntilDone) pause(this.duration);
        }
    }

    /**
     * Play three notes together, as a chord.
     * @param note1 the first note, eg: Note.C
     * @param note2 the second note, eg: Note.E
     * @param note3 the third note, eg: Note.G
     * @param duration how long the chord lasts, eg: BeatFraction.Whole
     * @param playbackMode wait for the chord to end, or play it in the background
     */
    //% blockId=mvgjunior_play_chord
    //% block="play chord $note1 $note2 $note3 for $duration $playbackMode"
    //% note1.shadow=device_note note1.defl=262
    //% note2.shadow=device_note note2.defl=330
    //% note3.shadow=device_note note3.defl=392
    //% duration.shadow=device_beat
    //% inlineInputMode=inline
    //% group="Music" weight=100
    export function playChord(note1: number, note2: number, note3: number, duration: number, playbackMode: music.PlaybackMode): void {
        new ChordPlayable([note1, note2, note3], duration).play(playbackMode);
    }
}
