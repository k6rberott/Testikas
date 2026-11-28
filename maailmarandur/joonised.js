"use strict";

// Mandrite üldistatud rannajooned [pikkuskraad, laiuskraad].
const mandrid = [
  [[-168,67],[-150,71],[-125,72],[-100,76],[-78,73],[-62,57],[-52,48],[-67,45],[-76,36],[-81,25],[-90,29],[-98,22],[-87,20],[-83,10],[-77,8],[-83,8],[-94,16],[-110,24],[-117,33],[-125,48],[-134,57],[-150,59],[-165,55],[-158,62]],
  [[-82,10],[-72,12],[-61,9],[-51,4],[-35,-6],[-42,-22],[-52,-31],[-65,-49],[-68,-55],[-75,-50],[-74,-38],[-71,-24],[-81,-7]],
  [[-74,77],[-61,82],[-30,83],[-15,76],[-25,66],[-44,60],[-57,67]],
  [[-17,14],[-16,23],[-8,35],[10,37],[25,32],[34,31],[44,12],[51,11],[42,-1],[38,-15],[32,-28],[19,-35],[15,-29],[11,-17],[13,-5],[8,4],[-5,5],[-14,9]],
  [[-10,36],[-9,44],[1,48],[6,53],[13,56],[13,64],[23,71],[40,69],[55,70],[72,74],[103,77],[132,72],[160,68],[179,68],[179,60],[163,59],[153,52],[141,49],[134,43],[125,39],[121,31],[113,22],[105,21],[109,10],[102,3],[98,13],[91,22],[87,22],[80,8],[74,16],[69,23],[60,25],[55,25],[51,16],[43,13],[35,29],[35,36],[27,41],[22,36],[16,41],[11,45],[7,43],[2,43],[-1,36]],
  [[112,-22],[123,-16],[132,-12],[138,-17],[143,-11],[154,-27],[150,-36],[141,-39],[132,-32],[116,-35]],
  [[95,5],[105,-1],[106,-6],[99,-4]], [[108,6],[119,7],[117,-4],[110,-2]],
  [[131,-2],[149,-4],[151,-10],[139,-8]], [[47,-13],[51,-16],[46,-26],[43,-23]],
  [[-8,50],[-6,58],[-2,58],[2,52]], [[138,35],[143,45],[145,43],[141,35]],
  [[166,-46],[175,-38],[178,-38],[172,-45]], [[-180,-72],[-130,-74],[-80,-73],[-62,-64],[-54,-74],[-10,-70],[52,-66],[100,-66],[148,-70],[180,-72],[180,-90],[-180,-90]]
];

const texture = document.createElement("canvas");
texture.width = 720;
texture.height = 360;
const brush = texture.getContext("2d");
brush.fillStyle = "#277ed4";
brush.fillRect(0, 0, 720, 360);
brush.fillStyle = "#67ddab";
for (const outline of mandrid) {
  brush.beginPath();
  outline.forEach(([lon, lat], i) => brush[i ? "lineTo" : "moveTo"]((lon + 180) * 2, (90 - lat) * 2));
  brush.closePath();
  brush.fill();
}
const globeTexture = brush.getImageData(0, 0, 720, 360).data;

function joonistaMaa(canvas, lon = 20, lat = 18, jooned = false) {
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const r = size * .425;
  const center = size / 2;
  const image = ctx.createImageData(size, size);
  const radians = Math.PI / 180;
  const sinLat = Math.sin(lat * radians);
  const cosLat = Math.cos(lat * radians);
  for (let y = Math.ceil(center-r); y < center+r; y++) {
    for (let x = Math.ceil(center-r); x < center+r; x++) {
      const east = (x - center) / r;
      const north = (center - y) / r;
      const depthSquared = 1 - east * east - north * north;
      if (depthSquared <= 0) continue;
      const depth = Math.sqrt(depthSquared);
      const latitude = Math.asin(north * cosLat + depth * sinLat) / radians;
      const longitude = lon + Math.atan2(east, depth * cosLat - north * sinLat) / radians;
      const column = Math.floor(((longitude + 180) % 360 + 360) % 360 * 2);
      const row = Math.max(0, Math.min(359, Math.floor((90 - latitude) * 2)));
      const source = (row * 720 + column) * 4;
      const target = (y * size + x) * 4;
      const equator = jooned && Math.abs(latitude) < .8;
      const meridian = jooned && Math.abs(Math.sin(longitude * radians) * Math.cos(latitude * radians)) < .014;
      const grid = jooned && (Math.abs(Math.sin(latitude * radians * 6)) < .033 ||
        Math.abs(Math.sin(longitude * radians * 6) * Math.cos(latitude * radians)) < .032);
      const shade = .68 + .29 * depth + .10 * (north - east);
      const color = equator ? [255,222,99] : meridian ? [255,147,204] : grid ? [122,204,248] : null;
      for (let channel = 0; channel < 3; channel++) {
        image.data[target + channel] = (color ? color[channel] : globeTexture[source + channel]) * shade;
      }
      image.data[target + 3] = Math.min(255, depthSquared * r * 170);
    }
  }
  ctx.putImageData(image, 0, 0);
  ctx.beginPath();
  ctx.arc(center, center, r, 0, 2 * Math.PI);
  ctx.strokeStyle = "#b2dfff";
  ctx.lineWidth = 2;
  ctx.stroke();
}

const kohad = {
  kask: { nimi: "Kase küla", x: 2, y: 2, mark: "●", liik: "Küla" },
  saar: { nimi: "Saariku mets", x: 6, y: 2, mark: "▲", liik: "Mets" },
  vesi: { nimi: "Sinijärv", x: 6, y: 5, mark: "≈", liik: "Järv" }
};

function joonistaKaart(canvas, esimene = "", teine = "") {
  const ctx = canvas.getContext("2d");
  const ruut = 65;
  const punkt = key => [kohad[key].x * ruut + 20, kohad[key].y * ruut + 10];
  ctx.fillStyle = "#e7f5ce";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#abbf9f";
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(i * ruut + 20, 0);
    ctx.lineTo(i * ruut + 20, canvas.height);
    ctx.moveTo(0, i * ruut + 10);
    ctx.lineTo(canvas.width, i * ruut + 10);
    ctx.stroke();
  }
  ctx.fillStyle = "#70c7ed";
  ctx.beginPath();
  ctx.ellipse(...punkt("vesi"), 55, 37, -.2, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = "#b0dc9a";
  ctx.beginPath();
  ctx.ellipse(...punkt("saar"), 53, 33, .2, 0, 2 * Math.PI);
  ctx.fill();
  if (esimene && teine) {
    ctx.strokeStyle = "#5b2baa";
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(...punkt(esimene));
    ctx.lineTo(...punkt(teine));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.textAlign = "center";
  for (const [key, koht] of Object.entries(kohad)) {
    const [x,y] = punkt(key);
    ctx.fillStyle = key === esimene || key === teine ? "#5b2baa" : "#184535";
    ctx.font = "bold 31px system-ui";
    ctx.fillText(koht.mark, x, y + 10);
    ctx.font = "bold 19px system-ui";
    ctx.fillText(koht.nimi, x, y + 33);
  }
  ctx.fillStyle = "#20273e";
  ctx.font = "bold 22px system-ui";
  ctx.fillText("P", 62, 40);
  ctx.fillText("↑", 62, 65);
  ctx.fillRect(30, 353, ruut, 5);
  ctx.font = "bold 15px system-ui";
  ctx.fillText("1 km", 62, 376);
}
