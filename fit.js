// A line of best fit (least squares) that updates while a dot is dragged.
const W = 420, H = 300;
const svg = document.getElementById("plot");
const line = document.getElementById("line");
const out = document.getElementById("fit");
const dots = [...svg.querySelectorAll(".dot")];
const gaps = [...svg.querySelectorAll(".gap")];
const start = dots.map((d) => [+d.getAttribute("cx"), +d.getAttribute("cy")]);
let pts = start.map((p) => [...p]);

function draw() {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n;
  const my = pts.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (const [x, y] of pts) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  if (sxx < 1) return;
  const slope = sxy / sxx;
  const at = (x) => my + slope * (x - mx);
  line.setAttribute("x1", 0); line.setAttribute("y1", at(0));
  line.setAttribute("x2", W); line.setAttribute("y2", at(W));
  pts.forEach(([x, y], i) => {
    dots[i].setAttribute("cx", x); dots[i].setAttribute("cy", y);
    gaps[i].setAttribute("x1", x); gaps[i].setAttribute("x2", x);
    gaps[i].setAttribute("y1", y); gaps[i].setAttribute("y2", at(x));
  });
  const r2 = syy < 1 ? 0 : (sxy * sxy) / (sxx * syy);
  out.textContent = `The line explains ${Math.round(r2 * 100)}% of the ups and downs`;
}

function move(i, x, y) {
  pts[i] = [Math.min(W - 10, Math.max(10, x)), Math.min(H - 10, Math.max(10, y))];
  draw();
}

dots.forEach((dot, i) => {
  dot.addEventListener("pointerdown", (e) => { dot.setPointerCapture(e.pointerId); });
  dot.addEventListener("pointermove", (e) => {
    if (!dot.hasPointerCapture(e.pointerId)) return;
    const box = svg.getBoundingClientRect();
    move(i, (e.clientX - box.left) * W / box.width, (e.clientY - box.top) * H / box.height);
  });
  dot.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (!step) return;
    e.preventDefault();
    move(i, pts[i][0] + step[0], pts[i][1] + step[1]);
  });
});
document.getElementById("reset").addEventListener("click", () => { pts = start.map((p) => [...p]); draw(); });
draw();
