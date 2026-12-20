// The "whole game is breaking down" effect. The look is all CSS (glitch.css); this file just walks through
// the stages on a timer by adding classes to <html>, and plays a sound for each beat.
//
// Each timeline entry is { at, stage?, sound?, end? }:
//   at     milliseconds after the glitch starts
//   stage  turns on the CSS class glitch-<stage>. Stages stack, so each one adds to the chaos
//   sound  URL of a sound to play at that moment (import it like the other sounds in GameBoard.vue).
//          An entry can have just a sound, to hit an extra sound effect between stages
//   end    true on the last entry: everything is switched off and the game is normal again

import './glitch.css'

import glitchSound1 from './assets/glitch_1.mp3'
import glitchSound2 from './assets/glitch_2.mp3'
import glitchSound3 from './assets/glitch_3.mp3'
import glitchSound4 from './assets/glitch_4.mp3'

export const GLITCH_TIMELINE = [
  { at: 0,     stage: 'twitch', sound: glitchSound1 }, // tiny hiccups, you could almost miss them
  { at: 2500,  stage: 'split',  sound: glitchSound2 }, // colour channels drift apart, scanlines
  { at: 5000,  stage: 'tear',   sound: glitchSound3 }, // rows lurch sideways, bars of the screen invert
  { at: 7500,  stage: 'melt',   sound: glitchSound4 }, // full thrash: everything spins, falls and changes font
  { at: 10500, stage: 'crash',  sound: null }, // collapses to a line, then a dot, like a TV turning off
  { at: 12000, stage: 'dead',   sound: null }, // black screen, fake error log
  { at: 15500, stage: 'reboot', sound: null }, // flickers back to life
  { at: 17000, end: true },
];

const STAGES = ['twitch', 'split', 'tear', 'melt', 'crash', 'dead', 'reboot'];
const RESPECT_REDUCED_MOTION = true; // this effect strobes; skip it for anyone whose OS asks for less motion

let running = null;

// Switch everything off right away and put the page back how it was
export function stopGlitch() {
  if (!running) {
    return;
  }
  const { timers, audios, scrollY, finish } = running;
  running = null;
  timers.forEach(clearTimeout);
  audios.forEach(audio => audio.pause());
  document.documentElement.classList.remove('glitching', ...STAGES.map(s => 'glitch-' + s));
  window.scrollTo(0, scrollY);
  finish();
}

// Runs the glitch. The returned promise resolves when it is over (or has been stopped).
export function playGlitch(timeline = GLITCH_TIMELINE) {
  stopGlitch();
  if (RESPECT_REDUCED_MOTION && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    console.log('Skipping the glitch because the OS is set to reduce motion');
    return Promise.resolve();
  }

  return new Promise(resolve => {
    const root = document.documentElement;
    const scrollY = window.scrollY;
    // Fixed-position things (the gift video) would shift if the page were scrolled while #app is transformed
    window.scrollTo(0, 0);
    root.classList.add('glitching');

    running = { timers: [], audios: [], scrollY, finish: resolve };
    timeline.forEach(entry => {
      running.timers.push(setTimeout(() => {
        if (entry.stage) {
          root.classList.add('glitch-' + entry.stage);
        }
        if (entry.sound) {
          const audio = new Audio(entry.sound);
          running.audios.push(audio);
          audio.play().catch(err => console.log('glitch sound failed: ' + err));
        }
        if (entry.end) {
          stopGlitch();
        }
      }, entry.at));
    });
  });
}

// Handy while tweaking the CSS: type playGlitch() into the browser console instead of opening a gift
if (import.meta.env.DEV) {
  window.playGlitch = playGlitch;
  window.stopGlitch = stopGlitch;
}
