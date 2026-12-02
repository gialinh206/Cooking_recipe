// kind: tom | leaf | chi | lem | gar | pep. speed âm/dương quyết định hướng trôi khi cuộn.
const FloatingIngredient = ({
  kind,
  speed = 0.12,
  rot,
  delay = 0,
  className = "",
  style,
}) => (
  <i
    className={`ing ${className}`}
    style={style}
    data-speed={speed}
    data-rot={rot}
    aria-hidden="true"
  >
    <b className={`ing-${kind}`} style={{ "--d": `${delay}s` }} />
  </i>
);
export default FloatingIngredient;
