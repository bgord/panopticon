import * as bg from "@bgord/ui";
import type { FrameSnapshot } from "../../modules/facilities/value-objects/frame-snapshot";

type Props = { frame: FrameSnapshot["key"] } & React.JSX.IntrinsicElements["a"];

export function Frame(props: Props) {
  const { frame, ...rest } = props;

  return (
    <a
      className="c-link"
      href={`/api/digest?key=${encodeURIComponent(frame)}`}
      rel="noopener"
      style={{ ...bg.Rhythm(175).times(1).width, ...bg.Rhythm(130).times(1).height }}
      target="_blank"
      {...rest}
    >
      <img
        alt={props.frame}
        loading="lazy"
        src={`/api/digest?key=${encodeURIComponent(frame)}`}
        style={{ ...bg.Rhythm(175).times(1).width, ...bg.Rhythm(130).times(1).height }}
      />
    </a>
  );
}
