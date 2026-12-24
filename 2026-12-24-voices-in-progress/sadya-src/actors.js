for (const n of ['host', 'kid']) { actors[n] = new Card(1.6, 3.2, 800, 1600, (g, o) => C.drawMalayali(g, o)); actors[n].blob = blobShadow(1.6, 0.9); }
actors.star = new Card(3.0, 3.9, 1000, 1300, (g, o) => C.drawPappadam(g, o)); actors.star.blob = blobShadow(1.8, 0.9);
actors.tap = new Card(1.7, 2.21, 800, 1040, (g, o) => C.drawTap(g, o));
for (const n of ['f1', 'f2', 'f3']) actors[n] = new Card(1.5, 1.1, 900, 660, (g, o) => C.drawFace(g, o));
