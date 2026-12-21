import { useEffect, useRef } from "react";

export default function Matrix() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    function draw() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const scale = Math.min(devicePixelRatio, 2);
      if (canvas.width !== Math.round(w*scale) || canvas.height !== Math.round(h*scale)) {
        canvas.width = Math.round(w*scale);
        canvas.height = Math.round(h*scale);
        ctx.setTransform(scale,0,0,scale,0,0);
      }
      ctx.clearRect(0,0,w,h);
      ctx.font = "12px monospace";
      ctx.fillStyle = "white";
      const time = motion.matches ? 0 : performance.now()/1000;
      for (let x=0; x<w; x+=13) {
        const seed = Math.abs(Math.sin(x*77.31));
        const head = (seed*1391 + time*(12+seed*24)) % (h+260);
        for (let y=0; y<h; y+=16) {
          const trail = (head-y+h+260)%(h+260);
          ctx.globalAlpha = .075 + .53*Math.exp(-trail/85);
          ctx.fillText(Math.sin(x*13+y*27)>0 ? "1":"0",x,y);
        }
      }
      if (!motion.matches) timer = setTimeout(draw,100);
    }
    function refresh() { clearTimeout(timer); draw(); }
    const observer = new ResizeObserver(refresh);
    observer.observe(canvas);
    motion.addEventListener("change",refresh);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change",refresh);
      clearTimeout(timer);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true"/>;
}
