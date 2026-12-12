/* =====================================================================
   AI AUTONO — hero-3d.js
   Interactive 3D perspective automation network animation (Hero canvas)
   Matches live aiautono.io purple/violet/cyan aesthetic, adapts to
   Light & Dark modes, and respects prefers-reduced-motion.
   ===================================================================== */
(function () {
  var canvas = document.getElementById('hero3d');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var W = 0, H = 0, DPR = 1;
  var mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;

  var nodes = [];
  var edges = [];
  var pulses = [];
  var labels = [
    { text: 'AI AGENT', x: -240, y: -110, z: 120 },
    { text: 'TRIGGER', x: 120, y: 155, z: 60 },
    { text: 'FILTER', x: 280, y: 120, z: 80 },
    { text: 'SEND', x: -80, y: -155, z: -40 },
    { text: 'ACTIVE', x: 165, y: -135, z: 40 }
  ];

  function isLight() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.floor(rect.width));
    H = Math.max(1, Math.floor(rect.height));
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function seed() {
    nodes = [];
    edges = [];
    pulses = [];
    var count = W < 640 ? 28 : 48;
    var spreadX = Math.min(W * 0.52, 560);
    var spreadY = Math.min(H * 0.44, 320);

    for (var i = 0; i < count; i++) {
      var kind = i % 9 === 0 ? 'cyan' : (i % 7 === 0 ? 'amber' : 'violet');
      nodes.push({
        x: (Math.random() - 0.5) * spreadX * 2,
        y: (Math.random() - 0.5) * spreadY * 2,
        z: (Math.random() - 0.5) * 420,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.14,
        vz: (Math.random() - 0.5) * 0.16,
        r: kind === 'cyan' ? 3.8 : (kind === 'amber' ? 3.4 : 2.2 + Math.random() * 2.2),
        kind: kind
      });
    }

    for (var a = 0; a < nodes.length; a++) {
      for (var b = a + 1; b < nodes.length; b++) {
        var dx = nodes[a].x - nodes[b].x;
        var dy = nodes[a].y - nodes[b].y;
        var dz = nodes[a].z - nodes[b].z;
        var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 210 && edges.length < count * 2.3) {
          edges.push([a, b]);
        }
      }
    }

    for (var p = 0; p < Math.min(18, edges.length); p++) {
      pulses.push({
        edge: Math.floor(Math.random() * edges.length),
        t: Math.random(),
        speed: 0.004 + Math.random() * 0.006,
        cyan: p % 3 === 0
      });
    }
  }

  function project(x, y, z, rotY, rotX) {
    var cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    var cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    var x1 = x * cosY - z * sinY;
    var z1 = z * cosY + x * sinY;
    var y2 = y * cosX - z1 * sinX;
    var z2 = z1 * cosX + y * sinX;
    var fov = 620;
    var scale = fov / (fov + z2 + 240);
    return {
      x: W / 2 + x1 * scale,
      y: H / 2 + y2 * scale,
      scale: scale,
      depth: z2
    };
  }

  function drawWireCard(px, py, scale, type, light) {
    var w = 78 * scale, h = 54 * scale;
    ctx.save();
    ctx.translate(px - w / 2, py - h / 2);
    ctx.strokeStyle = light ? 'rgba(107,29,170,0.16)' : 'rgba(209,79,255,0.22)';
    ctx.fillStyle = light ? 'rgba(107,29,170,0.04)' : 'rgba(30,7,69,0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(0, 0, w, h, 8 * scale) : ctx.rect(0, 0, w, h);
    ctx.fill();
    ctx.stroke();

    if (type === 'chat-big') {
      // Large rounded chat bubble icon matching live aiautono.io
      var s = 112 * scale;
      ctx.restore();
      ctx.save();
      ctx.translate(px - s / 2, py - s / 2);
      ctx.strokeStyle = light ? 'rgba(107,29,170,0.2)' : 'rgba(209,79,255,0.28)';
      ctx.fillStyle = light ? 'rgba(107,29,170,0.04)' : 'rgba(30,7,69,0.42)';
      ctx.lineWidth = 2.4 * scale;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(0, 0, s, s, 24 * scale) : ctx.rect(0, 0, s, s);
      ctx.fill();
      ctx.stroke();
      // Chat bubble outline inside
      ctx.strokeStyle = light ? 'rgba(107,29,170,0.32)' : 'rgba(184,168,212,0.45)';
      ctx.lineWidth = 4 * scale;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(s * 0.25, s * 0.3);
      ctx.lineTo(s * 0.75, s * 0.3);
      ctx.lineTo(s * 0.75, s * 0.65);
      ctx.lineTo(s * 0.48, s * 0.65);
      ctx.lineTo(s * 0.34, s * 0.77);
      ctx.lineTo(s * 0.34, s * 0.65);
      ctx.lineTo(s * 0.25, s * 0.65);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.37, s * 0.44); ctx.lineTo(s * 0.63, s * 0.44);
      ctx.moveTo(s * 0.37, s * 0.54); ctx.lineTo(s * 0.55, s * 0.54);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (type === 'bars') {
      var heights = [0.35, 0.65, 0.48, 0.85, 0.58];
      ctx.fillStyle = light ? 'rgba(124,42,232,0.22)' : 'rgba(209,79,255,0.28)';
      for (var i = 0; i < heights.length; i++) {
        var bw = (w - 20 * scale) / heights.length - 3 * scale;
        var bh = (h - 18 * scale) * heights[i];
        ctx.fillRect(10 * scale + i * (bw + 3 * scale), h - 9 * scale - bh, bw, bh);
      }
    } else {
      ctx.strokeStyle = light ? 'rgba(124,42,232,0.25)' : 'rgba(184,168,212,0.35)';
      ctx.lineWidth = 1.4 * scale;
      ctx.beginPath();
      ctx.moveTo(w * 0.25, h * 0.38); ctx.lineTo(w * 0.75, h * 0.38);
      ctx.moveTo(w * 0.25, h * 0.58); ctx.lineTo(w * 0.58, h * 0.58);
      ctx.stroke();
    }
    ctx.restore();
  }

  var t = 0;
  function render() {
    ctx.clearRect(0, 0, W, H);
    var light = isLight();

    mouseX += (targetX - mouseX) * 0.04;
    mouseY += (targetY - mouseY) * 0.04;
    if (!reduce) t += 0.0022;

    var rotY = Math.sin(t) * 0.24 + mouseX * 0.22;
    var rotX = Math.cos(t * 0.7) * 0.09 + mouseY * 0.14;

    var projected = [];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!reduce) {
        n.x += n.vx; n.y += n.vy; n.z += n.vz;
        if (Math.abs(n.x) > 580) n.vx *= -1;
        if (Math.abs(n.y) > 340) n.vy *= -1;
        if (Math.abs(n.z) > 220) n.vz *= -1;
      }
      projected.push(project(n.x, n.y, n.z, rotY, rotX));
    }

    // Floating wireframe cards (giant rounded chat bubble top-left + bar chart matching live aiautono.io)
    if (W >= 640) {
      var cChat = project(-255, -160, 60, rotY, rotX);
      var cBars = project(365, 115, 70, rotY, rotX);
      drawWireCard(cChat.x, cChat.y, cChat.scale * 1.15, 'chat-big', light);
      drawWireCard(cBars.x, cBars.y, cBars.scale * 1.3, 'bars', light);
    }

    // Draw orthogonal circuit-style edges + subtle direct links
    for (var e = 0; e < edges.length; e++) {
      var pA = projected[edges[e][0]];
      var pB = projected[edges[e][1]];
      var alpha = Math.max(0.06, Math.min(0.32, (pA.scale + pB.scale) * 0.16));
      ctx.strokeStyle = light
        ? 'rgba(107,29,170,' + (alpha * 0.7) + ')'
        : 'rgba(177,69,255,' + alpha + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      if (e % 3 === 0) {
        ctx.lineTo(pA.x, pB.y);
      }
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
    }

    // Traveling data pulses along edges
    if (!reduce) {
      for (var k = 0; k < pulses.length; k++) {
        var pu = pulses[k];
        pu.t += pu.speed;
        if (pu.t >= 1) {
          pu.t = 0;
          pu.edge = Math.floor(Math.random() * edges.length);
        }
        var ed = edges[pu.edge];
        if (!ed) continue;
        var aP = projected[ed[0]], bP = projected[ed[1]];
        var px = aP.x + (bP.x - aP.x) * pu.t;
        var py = aP.y + (bP.y - aP.y) * pu.t;
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = pu.cyan
          ? (light ? 'rgba(8,145,178,0.85)' : 'rgba(47,230,240,0.95)')
          : (light ? 'rgba(124,42,232,0.8)' : 'rgba(209,79,255,0.95)');
        ctx.fill();
      }
    }

    // Draw nodes with soft glow
    for (var j = 0; j < nodes.length; j++) {
      var nd = nodes[j], pr = projected[j];
      var rad = Math.max(1.2, nd.r * pr.scale);
      var col = nd.kind === 'cyan'
        ? (light ? 'rgba(8,145,178,0.75)' : 'rgba(47,230,240,0.92)')
        : (nd.kind === 'amber'
          ? (light ? 'rgba(180,83,9,0.55)' : 'rgba(255,200,87,0.72)')
          : (light ? 'rgba(107,29,170,0.55)' : 'rgba(209,79,255,0.78)'));

      if (!light && rad > 1.8) {
        var g = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, rad * 7.5);
        g.addColorStop(0, col);
        g.addColorStop(0.35, 'rgba(209,79,255,0.22)');
        g.addColorStop(1, 'rgba(138,43,226,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, rad * 7.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(pr.x, pr.y, rad, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    }

    // Subtle floating node micro-labels (like AI AGENT / FILTER on live aiautono.io)
    if (W >= 768) {
      ctx.font = '500 10px "Martian Mono", monospace';
      ctx.textAlign = 'center';
      for (var l = 0; l < labels.length; l++) {
        var lb = labels[l];
        var pl = project(lb.x, lb.y, lb.z, rotY, rotX);
        ctx.fillStyle = light ? 'rgba(107,29,170,0.28)' : 'rgba(184,168,212,0.34)';
        ctx.fillText(lb.text, pl.x, pl.y);
      }
    }

    if (!reduce) requestAnimationFrame(render);
  }

  window.addEventListener('mousemove', function (e) {
    targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('resize', function () {
    resize();
    seed();
    if (reduce) render();
  });

  resize();
  seed();
  render();
})();
