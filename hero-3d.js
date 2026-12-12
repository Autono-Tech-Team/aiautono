/* =====================================================================
   AI AUTONO — hero-3d.js
   Clean, calm perimeter 3D automation background matching live aiautono.io
   Keeps the center reading area unobstructed, places subtle glowing
   violet/amber orbs, faint circuit lines, and floating wireframe icons
   around the outer edges. Adapts to Light/Dark mode & reduced-motion.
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

  function isLight() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.floor(window.innerWidth));
    H = Math.max(1, Math.floor(window.innerHeight));
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function seed() {
    nodes = [];
    edges = [];
    var count = W < 640 ? 14 : 24;
    for (var i = 0; i < count; i++) {
      // Place nodes around the outer perimeter (avoid crowding center text zone)
      var side = i % 4;
      var x, y;
      if (side === 0) { // left band
        x = -(W * 0.28 + Math.random() * W * 0.22);
        y = (Math.random() - 0.5) * H * 0.82;
      } else if (side === 1) { // right band
        x = (W * 0.28 + Math.random() * W * 0.22);
        y = (Math.random() - 0.5) * H * 0.82;
      } else if (side === 2) { // top band
        x = (Math.random() - 0.5) * W * 0.78;
        y = -(H * 0.26 + Math.random() * H * 0.2);
      } else { // bottom band
        x = (Math.random() - 0.5) * W * 0.78;
        y = (H * 0.24 + Math.random() * H * 0.22);
      }
      var kind = i % 7 === 0 ? 'amber' : (i % 6 === 0 ? 'cyan' : 'violet');
      nodes.push({
        x: x,
        y: y,
        z: (Math.random() - 0.5) * 260,
        vx: (Math.random() - 0.5) * 0.09,
        vy: (Math.random() - 0.5) * 0.08,
        r: kind === 'violet' ? (3 + Math.random() * 2.5) : 3.2,
        kind: kind
      });
    }

    for (var a = 0; a < nodes.length; a++) {
      var links = 0;
      for (var b = a + 1; b < nodes.length && links < 2; b++) {
        var dx = nodes[a].x - nodes[b].x;
        var dy = nodes[a].y - nodes[b].y;
        if (Math.hypot(dx, dy) < Math.min(W * 0.26, 260)) {
          edges.push([a, b]);
          links++;
        }
      }
    }
  }

  function project(x, y, z, rotY, rotX) {
    var cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    var cosX = Math.cos(rotX), sinX = Math.sin(rotX);
    var x1 = x * cosY - z * sinY;
    var z1 = z * cosY + x * sinY;
    var y2 = y * cosX - z1 * sinX;
    var z2 = z1 * cosX + y * sinX;
    var fov = 760;
    var scale = fov / (fov + z2 + 180);
    return { x: W / 2 + x1 * scale, y: H / 2 + y2 * scale, scale: scale };
  }

  function drawChatIcon(px, py, s, light) {
    ctx.save();
    ctx.translate(px - s / 2, py - s / 2);
    ctx.strokeStyle = light ? 'rgba(107,29,170,0.16)' : 'rgba(209,79,255,0.22)';
    ctx.fillStyle = light ? 'rgba(107,29,170,0.03)' : 'rgba(30,7,69,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(0, 0, s, s, s * 0.22) : ctx.rect(0, 0, s, s);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = light ? 'rgba(107,29,170,0.25)' : 'rgba(184,168,212,0.34)';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(s * 0.27, s * 0.31);
    ctx.lineTo(s * 0.73, s * 0.31);
    ctx.lineTo(s * 0.73, s * 0.63);
    ctx.lineTo(s * 0.48, s * 0.63);
    ctx.lineTo(s * 0.35, s * 0.74);
    ctx.lineTo(s * 0.35, s * 0.63);
    ctx.lineTo(s * 0.27, s * 0.63);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function drawBoltIcon(px, py, s, light) {
    ctx.save();
    ctx.translate(px - s / 2, py - s / 2);
    ctx.strokeStyle = light ? 'rgba(107,29,170,0.14)' : 'rgba(209,79,255,0.18)';
    ctx.fillStyle = light ? 'rgba(107,29,170,0.025)' : 'rgba(30,7,69,0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(0, 0, s, s, s * 0.22) : ctx.rect(0, 0, s, s);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = light ? 'rgba(107,29,170,0.22)' : 'rgba(184,168,212,0.3)';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(s * 0.54, s * 0.24);
    ctx.lineTo(s * 0.34, s * 0.54);
    ctx.lineTo(s * 0.52, s * 0.54);
    ctx.lineTo(s * 0.46, s * 0.76);
    ctx.lineTo(s * 0.66, s * 0.46);
    ctx.lineTo(s * 0.48, s * 0.46);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  var t = 0;
  function render() {
    ctx.clearRect(0, 0, W, H);
    var light = isLight();

    mouseX += (targetX - mouseX) * 0.035;
    mouseY += (targetY - mouseY) * 0.035;
    if (!reduce) t += 0.0014;

    var rotY = Math.sin(t) * 0.14 + mouseX * 0.12;
    var rotX = Math.cos(t * 0.6) * 0.05 + mouseY * 0.08;

    var projected = [];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!reduce) {
        n.x += n.vx;
        n.y += n.vy;
      }
      projected.push(project(n.x, n.y, n.z, rotY, rotX));
    }

    // Subtle floating perimeter icons (kept far away from center headline/text)
    if (W >= 900) {
      var pChat = project(-W * 0.27, -H * 0.22, 40, rotY, rotX);
      var pBolt = project(-W * 0.41, H * 0.08, 30, rotY, rotX);
      drawChatIcon(pChat.x, pChat.y, 76 * pChat.scale, light);
      drawBoltIcon(pBolt.x, pBolt.y, 58 * pBolt.scale, light);
    }

    // Very subtle faint circuit lines
    for (var e = 0; e < edges.length; e++) {
      var pA = projected[edges[e][0]];
      var pB = projected[edges[e][1]];
      ctx.strokeStyle = light ? 'rgba(107,29,170,0.08)' : 'rgba(177,69,255,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      if (e % 2 === 0) ctx.lineTo(pA.x, pB.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
    }

    // Soft blurred glowing orbs matching live aiautono.io
    for (var j = 0; j < nodes.length; j++) {
      var nd = nodes[j], pr = projected[j];
      var rad = Math.max(1.5, nd.r * pr.scale);
      var glowR = rad * 8;
      var col = nd.kind === 'amber'
        ? (light ? 'rgba(180,83,9,0.22)' : 'rgba(255,200,87,0.38)')
        : (nd.kind === 'cyan'
          ? (light ? 'rgba(8,145,178,0.25)' : 'rgba(47,230,240,0.42)')
          : (light ? 'rgba(107,29,170,0.2)' : 'rgba(209,79,255,0.45)'));

      var g = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, glowR);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(138,43,226,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, glowR, 0, Math.PI * 2);
      ctx.fill();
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
