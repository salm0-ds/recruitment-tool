import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

// The walkthrough. Each step points at an element with a matching
// data-tour="..." attribute. Edit the text here, or add/remove steps.
export function startTour() {
  driver({
    showProgress: true,
    allowClose: true,
    steps: [
      {
        popover: {
          title: 'Welcome 👋',
          description: 'This is your Recruiter Assistant. Here’s a quick tour, it takes 30 seconds.',
        },
      },
      {
        element: '[data-tour="start"]',
        popover: {
          title: 'Start a meeting',
          description:
            'Click <b>Start meeting</b> and share your Teams tab or screen <b>with audio</b>. The mic button next to it transcribes only your microphone.',
        },
      },
      {
        element: '[data-tour="transcript"]',
        popover: {
          title: 'Live transcript',
          description: 'The conversation is transcribed here as it happens. Click the header to collapse it.',
        },
      },
      {
        element: '[data-tour="cards"]',
        popover: {
          title: 'Suggestions & research',
          description: 'Suggestions and research results show up here as cards while you talk.',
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
