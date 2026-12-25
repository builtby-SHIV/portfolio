import { MusicToggle } from "./Music";
import ThemeToggle from "./ThemeToggle";

/** The controls at the top right of every inner page. */
export default function PageTools() {
  return (
    <span className="flex items-center">
      <MusicToggle />
      <ThemeToggle />
    </span>
  );
}
