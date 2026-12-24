actors.bangle = new Card(1.0, 1.3, 1000, 1300, (g, o) => C.drawBangle(g, o)); actors.bangle.blob = blobShadow(0.9, 0.5);
actors.bot = new Card(1.7, 2.21, 1000, 1300, (g, o) => C.drawBot(g, o)); actors.bot.blob = blobShadow(1.5, 0.8);
for (const n of ['kid', 'pal']) { actors[n] = new Card(1.1, 2.2, 800, 1600, (g, o) => drawPerson(g, o)); actors[n].blob = blobShadow(1.1, 0.6); }
