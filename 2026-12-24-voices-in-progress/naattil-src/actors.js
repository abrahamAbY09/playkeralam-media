actors.vil = new Card(1.7, 2.21, 1000, 1300, (g, o) => C.drawVilakku(g, o)); actors.vil.blob = blobShadow(1.3, 0.8);
actors.tap = new Card(1.5, 1.95, 800, 1040, (g, o) => C.drawTap(g, o));
for (const n of ['p1', 'p2']) { actors[n] = new Card(1.25, 2.5, 800, 1600, (g, o) => C.drawMalayali(g, o)); actors[n].blob = blobShadow(1.2, 0.6); }
