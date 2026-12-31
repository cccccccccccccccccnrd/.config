# Chat follow fix

**Temporary.** This works around how Pi Roam (seen in 1.12.0) scrolls the chat, and goes once Pi Roam does it itself.

**Send, and you see it.** Send a message while you are scrolled up, even by one turn of the wheel, and Pi leaves it and
the answer below the screen. With this plugin your own send always takes the chat to its end, however far up you were.
Messages of other people and agents don't move it.

**A slip doesn't stop the chat.** The chat follows an answer while you are at its end. But any touch of the touchpad that
points up made it stop, also one that moved nothing you could see. With this plugin it keeps following after:

- a slip of the finger, up to 3 pixels up;
- scrolling a wide code block or table sideways while the finger drifts up a little;
- scrolling up in a box inside the chat that has a scroll of its own.

Scroll the chat up for real and it stays where you left it, until you send or scroll back down.

## When to delete it

After an update of Pi Roam, turn this plugin off and try both:

- scroll up a little and send a message;
- while an answer is being written, scroll a wide code block sideways and move two fingers up by a hair.

If the chat goes to its end and follows each time, delete the plugin.

## Limits

- The slips are a touchpad's and a mouse wheel's only. On a phone Pi's own behaviour stays; sending works there too.
- Scroll with a mouse wheel from a box inside the chat straight on into the chat while an answer is being written, and
  the chat may hold on to its end until you pause for a moment.
