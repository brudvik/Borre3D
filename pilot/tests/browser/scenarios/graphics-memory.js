/**
 * @file The browser takes the graphics memory back, and gives it again. The visitor is told to load the page once more,
 * and nothing fails while the message is shown.
 */
export default async function ({ wait, check }) {
  const context = document.querySelector('#view').getContext('webgl2');
  const memory = context?.getExtension('WEBGL_lose_context');
  check('the memory can be taken in this browser', !!memory);
  if (!memory) return;
  memory.loseContext();
  await wait(500);
  check('the visitor is offered to load the page again', !!document.querySelector('#loading button'));
  memory.restoreContext();
  await wait(1500);
  check('the graphics card is back', !context.isContextLost());
}
