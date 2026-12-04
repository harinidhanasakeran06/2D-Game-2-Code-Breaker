
let audio = null;

export function playTone(kind = "correct") {

    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    if (!audio) {
        audio = new AudioContextClass();
    }

    if (audio.state === "suspended") {
        audio.resume();
    }

    const settings = {
        correct: [760, "sine", 0.14],
        wrong: [170, "sawtooth", 0.22],
        unlock: [980, "triangle", 0.3]
    };

    const config = settings[kind] || [440, "sine", 0.12];

    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = config[1];
    oscillator.frequency.value = config[0];

    gain.gain.setValueAtTime(0.08, audio.currentTime);

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + config[2]
    );

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start();
    oscillator.stop(audio.currentTime + config[2]);

}
