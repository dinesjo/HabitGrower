// Root and ErrorPage both dismiss the static launch screen on first commit.
// Fonts use font-display: swap, so neither downloads nor the intro block input.
export function dismissLaunchScreen() {
  const screen = document.getElementById("hg-launch");
  if (!screen || screen.dataset.state === "leaving") return;

  screen.dataset.state = "leaving";
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.setTimeout(() => {
    screen.remove();
    document.getElementById("hg-launch-style")?.remove();
    document.documentElement.removeAttribute("data-hg-launch");
  }, reducedMotion ? 0 : 200);
}
