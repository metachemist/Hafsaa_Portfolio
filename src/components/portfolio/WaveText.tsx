/**
 * Rolling-letter hover label. Each word sits in a one-line window with a
 * copy of itself just below; hovering the nearest `.wave-target` ancestor
 * slides the copy up into view (see `.wave-*` in globals.css).
 */
export function WaveText({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <span className="wave-text">
      <span className="sr-only">{text}</span>
      <span className="wave-words" aria-hidden="true">
        {words.map((word, i) => (
          <span key={i}>
            <span className="wave-window">
              <span className="wave-glyph" data-char={word} style={{ transitionDelay: `${i * 30}ms` }}>
                {word}
              </span>
            </span>
            {i < words.length - 1 && ' '}
          </span>
        ))}
      </span>
    </span>
  );
}
