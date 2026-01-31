const socketHandler = (socket, io) => {
  console.log(`User connected: ${socket.id}`);

  socket.on('joinMatch', (matchId) => {
    socket.join(`match-${matchId}`);
    console.log(`User ${socket.id} joined match ${matchId}`);
  });

  socket.on('leaveMatch', (matchId) => {
    socket.leave(`match-${matchId}`);
    console.log(`User ${socket.id} left match ${matchId}`);
  });

  socket.on('joinLeague', (leagueId) => {
    socket.join(`league-${leagueId}`);
    console.log(`User ${socket.id} joined league ${leagueId}`);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
};

module.exports = { socketHandler };