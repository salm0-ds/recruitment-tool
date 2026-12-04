import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

// The walkthrough. Each step points at an element with a matching
// data-tour="..." attribute (steps without one show in the middle of the screen).
export function startTour() {
  driver({
    showProgress: true,
    allowClose: true,
    popoverClass: 'tour-popover',
    steps: [
      {
        popover: {
          title: 'Welcome 👋',
          description:
            'This is a live assistant for <b>recruiters on calls</b>. It listens to your meeting, writes a transcript, and suggests questions and quick research about what the client says, as they say it.<br><br>Here’s a quick tour.',
        },
      },
      {
        popover: {
          title: 'Good to know',
          description:
            '<ul class="tour-list">' +
            '<li>This is a <b>demo with a limited AI budget</b>. Please keep test calls short. If the budget runs out, it stops working.</li>' +
            '<li><b>Nothing is saved.</b> The transcript and cards disappear when you close the tab. Audio and text are only sent to the AI services (Deepgram and Claude) to process it live.</li>' +
            '</ul>',
        },
      },
      {
        element: '[data-tour="start"]',
        popover: {
          title: 'Start a meeting',
          description:
            'Open your meeting (e.g. Teams) <b>in a Chrome or Edge tab</b>, then click <b>Start meeting</b>.<br><br>No meeting? The mic button transcribes just your own voice, which is handy for a test.',
        },
      },
      {
        popover: {
          title: 'Choose what to share',
          description:
            'Your browser will ask what to share. To make sure it works:' +
            '<ol class="tour-list">' +
            '<li>Pick the <b>Chrome Tab</b> option (not Window or Entire Screen).</li>' +
            '<li>Select the tab your meeting is in.</li>' +
            '<li>Make sure <b>“Also share tab audio”</b> is switched <b>on</b>.</li>' +
            '<li>Click <b>Share</b>, then allow your microphone if asked.</li>' +
            '</ol>' +
            'Window sharing never includes sound, and Entire Screen only does on Windows, so a tab is the option that always works.',
        },
      },
      {
        element: '[data-tour="status"]',
        popover: {
          title: 'Wait for “Live”',
          description:
            'It shows <b>Connecting…</b> first. The server runs on a free plan and goes to sleep when nobody is using it, so the first start can take <b>up to a minute</b>.<br><br>Nothing is recorded until this says <b>Live</b>.',
        },
      },
      {
        element: '[data-tour="transcript"]',
        popover: {
          title: 'Live transcript',
          description: 'The conversation is transcribed here as it happens: <b>Me</b> is your mic and <b>Client</b> is the meeting audio. Click the header to collapse it.',
        },
      },
      {
        element: '[data-tour="cards"]',
        popover: {
          title: 'Suggestions & research',
          description: 'Suggested questions and research about what the client mentions show up here as cards while you talk.',
        },
      },
      {
        element: '[data-tour="pinned"]',
        popover: {
          title: 'Pinned',
          description: 'Pin a card or a note to keep it here, where it’s always visible.',
        },
      },
      {
        element: '[data-tour="input"]',
        popover: {
          title: 'Research or take notes',
          description: 'Type something and press <b>Enter</b> to research it, or click the pin to save it as a note.',
        },
      },
      {
        element: '[data-tour="help"]',
        popover: {
          title: 'That’s it!',
          description: 'Click this <b>?</b> any time to see this tour again.',
        },
      },
    ],
  }).drive()
}
